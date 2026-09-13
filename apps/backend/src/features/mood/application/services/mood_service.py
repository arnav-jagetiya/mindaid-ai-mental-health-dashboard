import uuid
from datetime import date
from typing import Optional

from src.shared.logging.logger import logger
from src.features.mood.domain.models.mood import MoodEntry
from src.features.mood.domain.schemas.mood import (
    MoodEntryCreate,
    MoodEntryUpdate,
    MoodEntryRead,
    MoodEntryPage,
)
from src.features.mood.domain.constants import DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE
from src.features.mood.domain.exceptions import MoodEntryNotFoundException
from src.features.mood.repository.interfaces.mood_repository import IMoodRepository


class MoodService:
    """Business logic, UPSERT orchestration, domain validation, and entity lifecycle management."""

    def __init__(self, repository: IMoodRepository):
        self.repository = repository

    async def upsert_mood_entry(self, user_id: uuid.UUID, request: MoodEntryCreate) -> MoodEntry:
        """Create or update a daily mood check-in (idempotent UPSERT)."""
        target_date = request.entry_date or date.today()

        # Check if an active entry already exists for target_date
        existing_entry = await self.repository.get_by_date(user_id, target_date)

        if existing_entry:
            # Update existing entry fields
            existing_entry.mood_score = request.mood_score
            existing_entry.energy_level = request.energy_level
            existing_entry.stress_level = request.stress_level
            existing_entry.sleep_hours = request.sleep_hours
            existing_entry.source = request.source
            existing_entry.notes = request.notes

            updated = await self.repository.update(existing_entry)
            logger.info(f"Mood entry updated via UPSERT [ID: {updated.id}] for User [ID: {user_id}] on Date: {target_date}")
            return updated

        # Create brand new entry
        entry = MoodEntry(
            user_id=user_id,
            entry_date=target_date,
            mood_score=request.mood_score,
            energy_level=request.energy_level,
            stress_level=request.stress_level,
            sleep_hours=request.sleep_hours,
            source=request.source,
            notes=request.notes,
        )

        created = await self.repository.create(entry)
        logger.info(f"Mood entry created via UPSERT [ID: {created.id}] for User [ID: {user_id}] on Date: {target_date}")
        return created

    async def get_mood_entry(self, user_id: uuid.UUID, entry_id: uuid.UUID) -> MoodEntry:
        """Retrieve an active mood entry owned by user_id."""
        entry = await self.repository.get_by_id(entry_id, user_id)
        if not entry:
            raise MoodEntryNotFoundException("Mood entry not found.")
        return entry

    async def get_user_mood_entries(
        self,
        user_id: uuid.UUID,
        start_date: Optional[date] = None,
        end_date: Optional[date] = None,
        mood_score: Optional[int] = None,
        cursor: Optional[str] = None,
        limit: int = DEFAULT_PAGE_SIZE,
    ) -> MoodEntryPage:
        """Fetch paginated mood entries for user returning structured MoodEntryPage."""
        safe_limit = max(1, min(limit, MAX_PAGE_SIZE))

        items, next_cursor, has_more, total_count = await self.repository.get_user_entries(
            user_id=user_id,
            start_date=start_date,
            end_date=end_date,
            mood_score=mood_score,
            cursor=cursor,
            limit=safe_limit,
        )

        # Convert ORM models to Pydantic schemas
        read_items = [MoodEntryRead.model_validate(item) for item in items]

        return MoodEntryPage(
            items=read_items,
            next_cursor=next_cursor,
            has_more=has_more,
            total_count=total_count,
        )

    async def update_mood_entry(
        self,
        user_id: uuid.UUID,
        entry_id: uuid.UUID,
        request: MoodEntryUpdate,
    ) -> MoodEntry:
        """Execute mood entry update."""
        entry = await self.get_mood_entry(user_id, entry_id)

        if request.entry_date is not None:
            entry.entry_date = request.entry_date

        if request.mood_score is not None:
            entry.mood_score = request.mood_score

        if request.energy_level is not None:
            entry.energy_level = request.energy_level

        if request.stress_level is not None:
            entry.stress_level = request.stress_level

        if request.sleep_hours is not None:
            entry.sleep_hours = request.sleep_hours

        if request.source is not None:
            entry.source = request.source

        if request.notes is not None:
            entry.notes = request.notes

        updated_entry = await self.repository.update(entry)
        logger.info(f"Mood entry updated successfully [ID: {entry_id}] for User [ID: {user_id}]")
        return updated_entry

    async def delete_mood_entry(self, user_id: uuid.UUID, entry_id: uuid.UUID) -> bool:
        """Execute soft delete of a mood entry owned by user_id."""
        entry = await self.get_mood_entry(user_id, entry_id)
        result = await self.repository.soft_delete(entry.id, user_id)
        logger.info(f"Mood entry soft-deleted [ID: {entry_id}] for User [ID: {user_id}]")
        return result
