import uuid
from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from src.shared.database.dependency import get_db
from src.shared.responses.success import SuccessResponse
from src.features.auth.domain.models.user import User
from src.features.auth.dependencies import get_current_active_user
from src.features.ai.domain.schemas.ai_schemas import (
    ChatRequest, ChatResponse, ConversationRead, ConversationDetail,
)
from src.features.ai import service as ai_service


router = APIRouter(prefix="/ai", tags=["AI Assistant"])


@router.post(
    "/chat",
    response_model=SuccessResponse[ChatResponse],
    status_code=status.HTTP_200_OK,
    summary="Send a message to the AI assistant",
)
async def chat(
    body: ChatRequest,
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(get_db),
) -> SuccessResponse[ChatResponse]:
    try:
        result = await ai_service.handle_chat(
            session=session,
            user_id=current_user.id,
            message=body.message,
            conversation_id=body.conversation_id,
        )
        return SuccessResponse(data=result, message="AI response generated.")
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))


@router.get(
    "/conversations",
    response_model=SuccessResponse[list[ConversationRead]],
    status_code=status.HTTP_200_OK,
    summary="List user conversations",
)
async def list_conversations(
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(get_db),
) -> SuccessResponse[list[ConversationRead]]:
    convs = await ai_service.list_conversations(session, current_user.id)
    return SuccessResponse(data=convs, message="Conversations retrieved.")


@router.get(
    "/conversations/{conversation_id}",
    response_model=SuccessResponse[ConversationDetail],
    status_code=status.HTTP_200_OK,
    summary="Get conversation with messages",
)
async def get_conversation(
    conversation_id: uuid.UUID,
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(get_db),
) -> SuccessResponse[ConversationDetail]:
    detail = await ai_service.get_conversation(session, current_user.id, conversation_id)
    if not detail:
        raise HTTPException(status_code=404, detail="Conversation not found.")
    return SuccessResponse(data=detail, message="Conversation retrieved.")


@router.delete(
    "/conversations/{conversation_id}",
    status_code=status.HTTP_200_OK,
    summary="Delete a conversation",
)
async def delete_conversation(
    conversation_id: uuid.UUID,
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(get_db),
) -> SuccessResponse[None]:
    deleted = await ai_service.delete_conversation(session, current_user.id, conversation_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Conversation not found.")
    return SuccessResponse(data=None, message="Conversation deleted.")
