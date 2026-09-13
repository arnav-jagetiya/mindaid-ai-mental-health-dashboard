from abc import ABC, abstractmethod
import uuid
from datetime import date
from typing import Optional, Tuple

from src.features.journal.domain.models.journal import JournalEntry
from src.features.journal.domain.models.tag import Tag


class IJournalRepository(ABC):
    """Interface for Journal persistence repository."""

    @abstractmethod
    async def create(self, entry: JournalEntry) -> JournalEntry:
        """Persist a fully prepared JournalEntry entity."""
        ...

    @abstractmethod
    async def get_by_id(self, entry_id: uuid.UUID, user_id: uuid.UUID) -> Optional[JournalEntry]:
        """Fetch an active journal entry by ID owned by user_id."""
        ...

    @abstractmethod
    async def get_user_entries(
        self,
        user_id: uuid.UUID,
        search_query: Optional[str] = None,
        mood_score: Optional[int] = None,
        start_date: Optional[date] = None,
        end_date: Optional[date] = None,
        tag_names: Optional[list[str]] = None,
        cursor: Optional[str] = None,
        limit: int = 20,
    ) -> Tuple[list[JournalEntry], Optional[str], bool, int]:
        """Fetch paginated active user journal entries matching multi-filter constraints."""
        ...

    @abstractmethod
    async def update(self, entry: JournalEntry) -> JournalEntry:
        """Persist updates to a JournalEntry entity."""
        ...

    @abstractmethod
    async def soft_delete(self, entry_id: uuid.UUID, user_id: uuid.UUID) -> bool:
        """Soft delete a journal entry by setting is_deleted=True."""
        ...

    @abstractmethod
    async def get_or_create_tags(self, tag_names: list[str]) -> list[Tag]:
        """Fetch or create Tag entities for normalized lowercase tag names."""
        ...

    @abstractmethod
    async def get_user_tags(self, user_id: uuid.UUID) -> list[Tag]:
        """Fetch all unique tags associated with active journal entries of user."""
        ...
