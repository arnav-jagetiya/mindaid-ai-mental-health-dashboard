import uuid
import time
from collections import defaultdict
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc, func, delete

from src.shared.logging.logger import logger
from src.features.ai.domain.models.conversation import Conversation, Message, MessageRole
from src.features.ai.domain.schemas.ai_schemas import (
    AIResponseData, SafetyLevel, ChatResponse,
    ConversationRead, ConversationDetail, MessageRead,
)
from src.features.ai.safety import classify_safety, get_crisis_response
from src.features.ai.context import (
    get_ai_consent, get_mood_context, get_journal_context, get_available_resources,
)
from src.features.ai.prompts import SYSTEM_INSTRUCTION, build_context_prompt
from src.features.ai.gemini import generate_ai_response


# Simple in-memory per-user rate limiter
_rate_limit: dict[str, list[float]] = defaultdict(list)
MAX_REQUESTS_PER_MINUTE = 10


def _check_rate_limit(user_id: uuid.UUID) -> bool:
    """Returns True if request should be allowed."""
    key = str(user_id)
    now = time.time()
    # Clean old entries
    _rate_limit[key] = [t for t in _rate_limit[key] if now - t < 60]
    if len(_rate_limit[key]) >= MAX_REQUESTS_PER_MINUTE:
        return False
    _rate_limit[key].append(now)
    return True


async def handle_chat(
    session: AsyncSession,
    user_id: uuid.UUID,
    message: str,
    conversation_id: Optional[uuid.UUID] = None,
) -> ChatResponse:
    """Orchestrate the complete AI chat flow."""

    # 1. Rate limit check
    if not _check_rate_limit(user_id):
        raise RuntimeError("You're sending messages too quickly. Please wait a moment.")

    # 2. Deterministic safety check FIRST
    safety_level = classify_safety(message)

    # 3. Get or create conversation
    if conversation_id:
        conv = await _get_user_conversation(session, user_id, conversation_id)
        if not conv:
            raise ValueError("Conversation not found.")
    else:
        conv = Conversation(user_id=user_id, title=message[:80])
        session.add(conv)
        await session.flush()

    # 4. Save user message
    user_msg = Message(
        conversation_id=conv.id,
        role=MessageRole.USER,
        content=message,
    )
    session.add(user_msg)
    await session.flush()

    # 5. Handle CRISIS — do NOT send to Gemini
    if safety_level == SafetyLevel.CRISIS:
        crisis_text = get_crisis_response()
        ai_msg = Message(
            conversation_id=conv.id,
            role=MessageRole.ASSISTANT,
            content=crisis_text,
        )
        session.add(ai_msg)
        await session.commit()

        # Get crisis resource IDs
        resources = await get_available_resources(session)
        crisis_resource_ids = [
            r["id"] for r in resources
            if r["content_type"] == "HELPLINE"
        ]

        return ChatResponse(
            conversation_id=conv.id,
            ai_response=AIResponseData(
                message=crisis_text,
                suggestions=["Call 112 for immediate emergency", "Call Tele-MANAS: 14416", "Call KIRAN: 1800-599-0019"],
                resource_ids=crisis_resource_ids,
                intent="crisis",
                safety_level=SafetyLevel.CRISIS,
                requires_human_support=True,
            ),
        )

    # 6. Check Domain Boundary / Relevance Guard
    # Need to get history early for the relevance guard context
    history = await _get_conversation_history(session, conv.id, limit=20)
    
    from src.features.ai.domain_guard import is_relevant_to_wellbeing, get_domain_boundary_response
    if not is_relevant_to_wellbeing(message, history):
        boundary_text = get_domain_boundary_response()
        ai_msg = Message(
            conversation_id=conv.id,
            role=MessageRole.ASSISTANT,
            content=boundary_text,
        )
        session.add(ai_msg)
        await session.commit()
        
        return ChatResponse(
            conversation_id=conv.id,
            ai_response=AIResponseData(
                message=boundary_text,
                suggestions=["How can I manage stress?", "I need someone to talk to."],
                resource_ids=[],
                intent="domain_boundary",
                safety_level=SafetyLevel.LOW,
                requires_human_support=False,
            ),
        )

    # 7. Build context (only if user consented)
    consent = await get_ai_consent(session, user_id)
    mood_ctx = None
    journal_ctx = None
    if consent:
        mood_ctx = await get_mood_context(session, user_id)
        journal_ctx = await get_journal_context(session, user_id)

    resources = await get_available_resources(session)
    context_prompt = build_context_prompt(mood_ctx, journal_ctx, resources)

    # 8. Build system instruction with safety level note
    system = SYSTEM_INSTRUCTION
    if safety_level == SafetyLevel.ELEVATED:
        system += "\n\nNOTE: The user may be in distress. Be extra gentle and encourage professional support if appropriate. Include crisis resources in your suggestions."
    if not consent:
        system += "\n\nNOTE: The user has NOT enabled AI personalization. Do NOT reference any mood or journal data. If asked about their mood/journal, explain that they can enable this in Profile settings."

    # 9. Call Gemini
    ai_data = await generate_ai_response(
        system_instruction=system,
        conversation_history=history,
        user_message=message,
        context_prompt=context_prompt,
    )

    # 10. Override safety level from deterministic check
    ai_data.safety_level = safety_level
    if safety_level == SafetyLevel.ELEVATED:
        ai_data.requires_human_support = True

    # 11. Validate resource IDs against actual resources
    valid_resource_ids = {r["id"] for r in resources}
    ai_data.resource_ids = [rid for rid in ai_data.resource_ids if rid in valid_resource_ids]

    # 12. Save assistant message
    assistant_msg = Message(
        conversation_id=conv.id,
        role=MessageRole.ASSISTANT,
        content=ai_data.message,
    )
    session.add(assistant_msg)
    await session.commit()

    return ChatResponse(
        conversation_id=conv.id,
        ai_response=ai_data,
    )


async def list_conversations(
    session: AsyncSession, user_id: uuid.UUID, limit: int = 20
) -> list[ConversationRead]:
    result = await session.execute(
        select(Conversation)
        .where(Conversation.user_id == user_id)
        .order_by(desc(Conversation.updated_at))
        .limit(limit)
    )
    convs = result.scalars().all()
    return [ConversationRead.model_validate(c) for c in convs]


async def get_conversation(
    session: AsyncSession, user_id: uuid.UUID, conversation_id: uuid.UUID
) -> Optional[ConversationDetail]:
    conv = await _get_user_conversation(session, user_id, conversation_id)
    if not conv:
        return None

    result = await session.execute(
        select(Message)
        .where(Message.conversation_id == conversation_id)
        .order_by(Message.created_at)
    )
    messages = result.scalars().all()

    return ConversationDetail(
        id=conv.id,
        title=conv.title,
        created_at=conv.created_at,
        updated_at=conv.updated_at,
        messages=[MessageRead.model_validate(m) for m in messages],
    )


async def delete_conversation(
    session: AsyncSession, user_id: uuid.UUID, conversation_id: uuid.UUID
) -> bool:
    conv = await _get_user_conversation(session, user_id, conversation_id)
    if not conv:
        return False
    await session.delete(conv)
    await session.commit()
    return True


async def _get_user_conversation(
    session: AsyncSession, user_id: uuid.UUID, conversation_id: uuid.UUID
) -> Optional[Conversation]:
    result = await session.execute(
        select(Conversation).where(
            Conversation.id == conversation_id,
            Conversation.user_id == user_id,
        )
    )
    return result.scalar_one_or_none()


async def _get_conversation_history(
    session: AsyncSession, conversation_id: uuid.UUID, limit: int = 20
) -> list[dict]:
    result = await session.execute(
        select(Message)
        .where(Message.conversation_id == conversation_id)
        .order_by(Message.created_at)
        .limit(limit)
    )
    messages = result.scalars().all()
    # Exclude the last message (current user message just added)
    history_msgs = messages[:-1] if messages else []
    return [{"role": m.role.value, "content": m.content} for m in history_msgs]
