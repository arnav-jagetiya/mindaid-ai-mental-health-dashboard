import uuid
from datetime import date
from typing import Optional, Tuple

from src.shared.logging.logger import logger
from src.features.journal.domain.models.journal import JournalEntry
from src.features.journal.domain.models.tag import Tag
from src.features.journal.domain.schemas.journal import JournalCreate, JournalUpdate
from src.features.journal.domain.constants import DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE
from src.features.journal.domain.exceptions import JournalNotFoundException
from src.features.journal.repository.interfaces.journal_repository import IJournalRepository


class JournalService:
    """Journal Application Service orchestrating domain rules and repository persistence."""

    def __init__(self, repository: IJournalRepository):
        self.repository = repository

    @staticmethod
    def _calculate_word_count(content: str) -> int:
        """Calculate word count for journal content string."""
        if not content:
            return 0
        return len(content.split())

    async def create_journal_entry(self, user_id: uuid.UUID, request: JournalCreate) -> JournalEntry:
        """Execute journal entry creation with tag resolution and word count calculation."""
        entry_date = request.entry_date or date.today()
        word_count = self._calculate_word_count(request.content)

        # Resolve tag entities in application service layer
        tags = []
        if request.tags:
            tags = await self.repository.get_or_create_tags(request.tags)

        # Build domain entity
        entry = JournalEntry(
            user_id=user_id,
            entry_date=entry_date,
            title=request.title,
            content=request.content,
            mood_score=request.mood_score,
            word_count=word_count,
            tags=tags,
        )

        created_entry = await self.repository.create(entry)
        logger.info(f"Journal entry created successfully [ID: {created_entry.id}] for User [ID: {user_id}]")
        return created_entry

    async def get_journal_entry(self, user_id: uuid.UUID, entry_id: uuid.UUID) -> JournalEntry:
        """Retrieve an active journal entry owned by user_id."""
        entry = await self.repository.get_by_id(entry_id, user_id)
        if not entry:
            raise JournalNotFoundException("Journal entry not found.")
        return entry

    async def get_user_journal_entries(
        self,
        user_id: uuid.UUID,
        search_query: Optional[str] = None,
        mood_score: Optional[int] = None,
        start_date: Optional[date] = None,
        end_date: Optional[date] = None,
        tag_names: Optional[list[str]] = None,
        cursor: Optional[str] = None,
        limit: int = DEFAULT_PAGE_SIZE,
    ) -> Tuple[list[JournalEntry], Optional[str], bool, int]:
        """Fetch paginated journal entries for user with multi-filter constraints."""
        safe_limit = max(1, min(limit, MAX_PAGE_SIZE))

        normalized_tags = None
        if tag_names:
            normalized_tags = [t.strip().lower() for t in tag_names if t.strip()]

        return await self.repository.get_user_entries(
            user_id=user_id,
            search_query=search_query,
            mood_score=mood_score,
            start_date=start_date,
            end_date=end_date,
            tag_names=normalized_tags,
            cursor=cursor,
            limit=safe_limit,
        )

    async def update_journal_entry(
        self,
        user_id: uuid.UUID,
        entry_id: uuid.UUID,
        request: JournalUpdate,
    ) -> JournalEntry:
        """Execute journal entry update."""
        entry = await self.get_journal_entry(user_id, entry_id)

        if request.entry_date is not None:
            entry.entry_date = request.entry_date

        if request.title is not None:
            entry.title = request.title

        if request.content is not None:
            entry.content = request.content
            entry.word_count = self._calculate_word_count(request.content)

        if request.mood_score is not None:
            entry.mood_score = request.mood_score

        if request.tags is not None:
            new_tags = await self.repository.get_or_create_tags(request.tags)
            entry.tags = new_tags

        updated_entry = await self.repository.update(entry)
        logger.info(f"Journal entry updated successfully [ID: {entry_id}] for User [ID: {user_id}]")
        return updated_entry

    async def delete_journal_entry(self, user_id: uuid.UUID, entry_id: uuid.UUID) -> bool:
        """Execute soft delete of a journal entry owned by user_id."""
        entry = await self.get_journal_entry(user_id, entry_id)
        result = await self.repository.soft_delete(entry.id, user_id)
        logger.info(f"Journal entry soft-deleted [ID: {entry_id}] for User [ID: {user_id}]")
        return result

    async def get_user_tags(self, user_id: uuid.UUID) -> list[Tag]:
        """Fetch all unique active tags used by user."""
        return await self.repository.get_user_tags(user_id)
