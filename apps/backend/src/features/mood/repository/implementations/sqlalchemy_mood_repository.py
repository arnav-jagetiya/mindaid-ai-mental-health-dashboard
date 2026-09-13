import base64
import uuid
from datetime import date, datetime, timezone
from typing import Optional, Tuple
from sqlalchemy import select, func, and_, or_, desc
from sqlalchemy.ext.asyncio import AsyncSession

from src.features.mood.domain.models.mood import MoodEntry
from src.features.mood.repository.interfaces.mood_repository import IMoodRepository


class SQLAlchemyMoodRepository(IMoodRepository):
    """SQLAlchemy 2.x AsyncSession implementation of IMoodRepository."""

    def __init__(self, session: AsyncSession):
        self.session = session

    async def create(self, entry: MoodEntry) -> MoodEntry:
        """Persist a fully prepared MoodEntry entity."""
        self.session.add(entry)
        await self.session.commit()
        await self.session.refresh(entry)
        return entry

    async def get_by_id(self, entry_id: uuid.UUID, user_id: uuid.UUID) -> Optional[MoodEntry]:
        """Fetch active mood entry by ID owned by user_id."""
        stmt = select(MoodEntry).where(
            MoodEntry.id == entry_id,
            MoodEntry.user_id == user_id,
            MoodEntry.is_deleted == False,
        )
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def get_by_date(self, user_id: uuid.UUID, entry_date: date) -> Optional[MoodEntry]:
        """Fetch active mood entry for a specific date owned by user_id."""
        stmt = select(MoodEntry).where(
            MoodEntry.user_id == user_id,
            MoodEntry.entry_date == entry_date,
            MoodEntry.is_deleted == False,
        )
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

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
        conditions = [
            MoodEntry.user_id == user_id,
            MoodEntry.is_deleted == False,
        ]

        if mood_score is not None:
            conditions.append(MoodEntry.mood_score == mood_score)

        if start_date is not None:
            conditions.append(MoodEntry.entry_date >= start_date)

        if end_date is not None:
            conditions.append(MoodEntry.entry_date <= end_date)

        # Total count query
        count_stmt = select(func.count(MoodEntry.id)).where(and_(*conditions))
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
                    MoodEntry.entry_date < c_entry_date,
                    and_(
                        MoodEntry.entry_date == c_entry_date,
                        MoodEntry.created_at < c_created_at,
                    ),
                    and_(
                        MoodEntry.entry_date == c_entry_date,
                        MoodEntry.created_at == c_created_at,
                        MoodEntry.id < c_id,
                    ),
                )
                conditions.append(cursor_cond)
            except (ValueError, TypeError, base64.binascii.Error):
                pass  # Ignore invalid cursor formatting gracefully

        # Build query fetching limit + 1 items to determine has_more
        stmt = (
            select(MoodEntry)
            .where(and_(*conditions))
            .order_by(
                desc(MoodEntry.entry_date),
                desc(MoodEntry.created_at),
                desc(MoodEntry.id),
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

    async def update(self, entry: MoodEntry) -> MoodEntry:
        """Persist updates to a MoodEntry entity."""
        entry.updated_at = datetime.now(timezone.utc)
        await self.session.commit()
        await self.session.refresh(entry)
        return entry

    async def soft_delete(self, entry_id: uuid.UUID, user_id: uuid.UUID) -> bool:
        """Soft delete a mood entry by setting is_deleted=True."""
        entry = await self.get_by_id(entry_id, user_id)
        if not entry:
            return False
        entry.is_deleted = True
        entry.deleted_at = datetime.now(timezone.utc)
        await self.session.commit()
        return True
