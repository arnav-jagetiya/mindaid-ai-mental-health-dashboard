import uuid
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from decimal import Decimal

from src.features.mood.domain.models.mood import MoodEntry
from src.features.journal.domain.models.journal import JournalEntry
from src.features.resources.domain.models.resource import Resource
from src.features.profile.domain.models.profile import UserProfile


async def get_ai_consent(session: AsyncSession, user_id: uuid.UUID) -> bool:
    """Check if user has enabled AI analysis."""
    result = await session.execute(
        select(UserProfile.ai_analysis_enabled).where(UserProfile.user_id == user_id)
    )
    row = result.scalar_one_or_none()
    return bool(row) if row is not None else False


async def get_mood_context(session: AsyncSession, user_id: uuid.UUID, limit: int = 7) -> Optional[str]:
    """Retrieve recent mood entries as summarized context string."""
    result = await session.execute(
        select(MoodEntry)
        .where(MoodEntry.user_id == user_id)
        .order_by(desc(MoodEntry.entry_date))
        .limit(limit)
    )
    entries = result.scalars().all()
    if not entries:
        return None

    lines = []
    scores = []
    for e in entries:
        parts = [f"Date: {e.entry_date}, Mood: {e.mood_score}/5"]
        if e.energy_level is not None:
            parts.append(f"Energy: {e.energy_level}/5")
        if e.stress_level is not None:
            parts.append(f"Stress: {e.stress_level}/5")
        if e.sleep_hours is not None:
            sh = float(e.sleep_hours) if isinstance(e.sleep_hours, Decimal) else e.sleep_hours
            parts.append(f"Sleep: {sh}h")
        if e.notes:
            parts.append(f"Note: {e.notes[:100]}")
        lines.append(", ".join(parts))
        scores.append(e.mood_score)

    avg = sum(scores) / len(scores)
    summary = f"Recent mood entries ({len(entries)} entries, avg mood: {avg:.1f}/5):\n"
    summary += "\n".join(lines)
    return summary


async def get_journal_context(session: AsyncSession, user_id: uuid.UUID, limit: int = 3) -> Optional[str]:
    """Retrieve recent journal entries as bounded context string."""
    result = await session.execute(
        select(JournalEntry)
        .where(JournalEntry.user_id == user_id, JournalEntry.is_deleted == False)
        .order_by(desc(JournalEntry.entry_date))
        .limit(limit)
    )
    entries = result.scalars().all()
    if not entries:
        return None

    lines = []
    for e in entries:
        title_str = f" — {e.title}" if e.title else ""
        # Truncate content to 300 chars to limit context size
        content_preview = e.content[:300] + ("..." if len(e.content) > 300 else "")
        mood_str = f" (mood: {e.mood_score}/5)" if e.mood_score else ""
        lines.append(f"[{e.entry_date}]{title_str}{mood_str}: {content_preview}")

    return f"Recent journal entries ({len(entries)} entries):\n" + "\n\n".join(lines)


async def get_available_resources(session: AsyncSession, limit: int = 15) -> list[dict]:
    """Retrieve available resources for AI recommendations."""
    result = await session.execute(
        select(Resource)
        .where(Resource.is_active == True)
        .order_by(Resource.display_order)
        .limit(limit)
    )
    resources = result.scalars().all()
    return [
        {
            "id": str(r.id),
            "title": r.title,
            "content_type": r.content_type.value if hasattr(r.content_type, 'value') else str(r.content_type),
            "description": r.description[:150],
        }
        for r in resources
    ]
