from abc import ABC, abstractmethod
import uuid
from datetime import date
from typing import Optional, Tuple

from src.features.mood.domain.models.mood import MoodEntry


class IMoodRepository(ABC):
    """Interface for Mood persistence repository."""

    @abstractmethod
    async def create(self, entry: MoodEntry) -> MoodEntry:
        """Persist a fully prepared MoodEntry entity."""
        ...

    @abstractmethod
    async def get_by_id(self, entry_id: uuid.UUID, user_id: uuid.UUID) -> Optional[MoodEntry]:
        """Fetch active mood entry by ID owned by user_id."""
        ...

    @abstractmethod
    async def get_by_date(self, user_id: uuid.UUID, entry_date: date) -> Optional[MoodEntry]:
        """Fetch active mood entry for a specific date owned by user_id."""
        ...

    @abstractmethod
    async def get_user_entries(
        self,
        user_id: uuid.UUID,
        start_date: Optional[date] = None,
        end_date: Optional[date] = None,
        mood_score: Optional[int] = None,
        cursor: Optional[str] = None,
        limit: int = 20,
    ) -> Tuple[list[MoodEntry], Optional[str], bool, int]:
        """Fetch paginated active user mood entries matching date-range constraints."""
        ...

    @abstractmethod
    async def update(self, entry: MoodEntry) -> MoodEntry:
        """Persist updates to a MoodEntry entity."""
        ...

    @abstractmethod
    async def soft_delete(self, entry_id: uuid.UUID, user_id: uuid.UUID) -> bool:
        """Soft delete a mood entry by setting is_deleted=True."""
        ...
