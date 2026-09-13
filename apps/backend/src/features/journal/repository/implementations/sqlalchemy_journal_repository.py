import base64
import uuid
from datetime import date, datetime, timezone
from typing import Optional, Tuple
from sqlalchemy import select, func, and_, or_, desc
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from src.features.journal.domain.models.journal import JournalEntry
from src.features.journal.domain.models.tag import Tag, journal_entry_tags
from src.features.journal.repository.interfaces.journal_repository import IJournalRepository


class SQLAlchemyJournalRepository(IJournalRepository):
    """SQLAlchemy 2.x AsyncSession implementation of IJournalRepository."""

    def __init__(self, session: AsyncSession):
        self.session = session

    async def create(self, entry: JournalEntry) -> JournalEntry:
        """Persist a fully prepared JournalEntry entity."""
        self.session.add(entry)
        await self.session.commit()
        await self.session.refresh(entry)
        return entry

    async def get_by_id(self, entry_id: uuid.UUID, user_id: uuid.UUID) -> Optional[JournalEntry]:
        """Fetch active journal entry by ID owned by user_id."""
        stmt = (
            select(JournalEntry)
            .options(selectinload(JournalEntry.tags))
            .where(
                JournalEntry.id == entry_id,
                JournalEntry.user_id == user_id,
                JournalEntry.is_deleted == False,
            )
        )
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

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
        conditions = [
            JournalEntry.user_id == user_id,
            JournalEntry.is_deleted == False,
        ]

        if mood_score is not None:
            conditions.append(JournalEntry.mood_score == mood_score)

        if start_date is not None:
            conditions.append(JournalEntry.entry_date >= start_date)

        if end_date is not None:
            conditions.append(JournalEntry.entry_date <= end_date)

        if tag_names:
            conditions.append(JournalEntry.tags.any(Tag.name.in_(tag_names)))

        if search_query and search_query.strip():
            query_str = search_query.strip()
            # Simple dictionary full-text search with ILIKE fallback for exact word snippets
            fts_condition = func.to_tsvector("simple", func.coalesce(JournalEntry.title, "") + " " + JournalEntry.content).op("@@")(
                func.plainto_tsquery("simple", query_str)
            )
            ilike_condition = or_(
                JournalEntry.title.ilike(f"%{query_str}%"),
                JournalEntry.content.ilike(f"%{query_str}%"),
            )
            conditions.append(or_(fts_condition, ilike_condition))

        # Total count query
        count_stmt = select(func.count(JournalEntry.id)).where(and_(*conditions))
        total_count_res = await self.session.execute(count_stmt)
        total_count = total_count_res.scalar_one() or 0

        # Decode Cursor if present
        if cursor:
            try:
                decoded = base64.b64decode(cursor.encode("utf-8")).decode("utf-8")
                c_entry_date_str, c_created_at_str, c_id_str = decoded.split("|")
                c_entry_date = date.fromisoformat(c_entry_date_str)
                c_created_at = datetime.fromisoformat(c_created_at_str)
                c_id = uuid.UUID(c_id_str)

                # Cursor condition for descending order: (entry_date, created_at, id) < (c_entry_date, c_created_at, c_id)
                cursor_cond = or_(
                    JournalEntry.entry_date < c_entry_date,
                    and_(
                        JournalEntry.entry_date == c_entry_date,
                        JournalEntry.created_at < c_created_at,
                    ),
                    and_(
                        JournalEntry.entry_date == c_entry_date,
                        JournalEntry.created_at == c_created_at,
                        JournalEntry.id < c_id,
                    ),
                )
                conditions.append(cursor_cond)
            except (ValueError, TypeError, base64.binascii.Error):
                pass  # Ignore invalid cursor formatting gracefully

        # Build query fetching limit + 1 items to determine has_more
        stmt = (
            select(JournalEntry)
            .options(selectinload(JournalEntry.tags))
            .where(and_(*conditions))
            .order_by(
                desc(JournalEntry.entry_date),
                desc(JournalEntry.created_at),
                desc(JournalEntry.id),
            )
            .limit(limit + 1)
        )

        result = await self.session.execute(stmt)
        entries = list(result.scalars().all())

        has_more = len(entries) > limit
        if has_more:
            items = entries[:limit]
        else:
            items = entries

        next_cursor = None
        if has_more and items:
            last_item = items[-1]
            raw_cursor = f"{last_item.entry_date.isoformat()}|{last_item.created_at.isoformat()}|{str(last_item.id)}"
            next_cursor = base64.b64encode(raw_cursor.encode("utf-8")).decode("utf-8")

        return items, next_cursor, has_more, total_count

    async def update(self, entry: JournalEntry) -> JournalEntry:
        """Persist updates to a JournalEntry entity."""
        entry.updated_at = datetime.now(timezone.utc)
        await self.session.commit()
        await self.session.refresh(entry)
        return entry

    async def soft_delete(self, entry_id: uuid.UUID, user_id: uuid.UUID) -> bool:
        """Soft delete a journal entry by setting is_deleted=True."""
        entry = await self.get_by_id(entry_id, user_id)
        if not entry:
            return False
        entry.is_deleted = True
        entry.deleted_at = datetime.now(timezone.utc)
        await self.session.commit()
        return True

    async def get_or_create_tags(self, tag_names: list[str]) -> list[Tag]:
        """Fetch or create Tag entities for normalized lowercase tag names."""
        if not tag_names:
            return []

        # Find existing tags
        stmt = select(Tag).where(Tag.name.in_(tag_names))
        result = await self.session.execute(stmt)
        existing_tags = list(result.scalars().all())
        existing_names = {t.name for t in existing_tags}

        # Create missing tags
        missing_names = set(tag_names) - existing_names
        new_tags = []
        for name in missing_names:
            tag = Tag(name=name)
            self.session.add(tag)
            new_tags.append(tag)

        if new_tags:
            await self.session.flush()

        return existing_tags + new_tags

    async def get_user_tags(self, user_id: uuid.UUID) -> list[Tag]:
        """Fetch all unique tags associated with active journal entries of user."""
        stmt = (
            select(Tag)
            .join(journal_entry_tags, Tag.id == journal_entry_tags.c.tag_id)
            .join(JournalEntry, JournalEntry.id == journal_entry_tags.c.journal_entry_id)
            .where(
                JournalEntry.user_id == user_id,
                JournalEntry.is_deleted == False,
            )
            .distinct()
            .order_by(Tag.name)
        )
        result = await self.session.execute(stmt)
        return list(result.scalars().all())
