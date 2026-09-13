import base64
import uuid
from datetime import datetime, timezone
from typing import Optional, Tuple
from sqlalchemy import select, func, and_, or_, desc
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from src.features.insights.domain.models.insight import (
    InsightAnalysis,
    InsightAnalysisType,
    InsightAnalysisStatus,
    InsightRecommendedResource,
)
from src.features.resources.domain.models.resource import Resource
from src.features.insights.repository.interfaces.insight_repository import IInsightRepository


class SQLAlchemyInsightRepository(IInsightRepository):
    """SQLAlchemy 2.x AsyncSession implementation of IInsightRepository."""

    def __init__(self, session: AsyncSession):
        self.session = session

    async def get_latest_active_insight(
        self, user_id: uuid.UUID, analysis_type: InsightAnalysisType
    ) -> Optional[InsightAnalysis]:
        """Fetch latest active non-expired completed insight analysis for a user."""
        now = datetime.now(timezone.utc)
        stmt = (
            select(InsightAnalysis)
            .options(
                selectinload(InsightAnalysis.recommended_resources).selectinload(
                    InsightRecommendedResource.resource
                )
            )
            .where(
                and_(
                    InsightAnalysis.user_id == user_id,
                    InsightAnalysis.analysis_type == analysis_type,
                    InsightAnalysis.status == InsightAnalysisStatus.COMPLETED,
                    InsightAnalysis.expires_at > now,
                )
            )
            .order_by(desc(InsightAnalysis.expires_at))
            .limit(1)
        )
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def get_by_id(
        self, insight_id: uuid.UUID, user_id: uuid.UUID
    ) -> Optional[InsightAnalysis]:
        """Fetch single insight analysis by UUID and user ownership."""
        stmt = (
            select(InsightAnalysis)
            .options(
                selectinload(InsightAnalysis.recommended_resources).selectinload(
                    InsightRecommendedResource.resource
                )
            )
            .where(
                and_(
                    InsightAnalysis.id == insight_id,
                    InsightAnalysis.user_id == user_id,
                )
            )
        )
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def get_user_insight_history(
        self,
        user_id: uuid.UUID,
        analysis_type: Optional[InsightAnalysisType] = None,
        cursor: Optional[str] = None,
        limit: int = 20,
    ) -> Tuple[list[InsightAnalysis], Optional[str], bool, int]:
        """Fetch paginated historic insight analyses for a user."""
        conditions = [InsightAnalysis.user_id == user_id]

        if analysis_type is not None:
            conditions.append(InsightAnalysis.analysis_type == analysis_type)

        # Count query
        count_stmt = select(func.count(InsightAnalysis.id)).where(and_(*conditions))
        total_count_res = await self.session.execute(count_stmt)
        total_count = total_count_res.scalar_one() or 0

        # Decode cursor if present
        if cursor:
            try:
                decoded = base64.b64decode(cursor.encode("utf-8")).decode("utf-8")
                c_gen_at_str, c_id_str = decoded.split("|")
                c_gen_at = datetime.fromisoformat(c_gen_at_str)
                c_id = uuid.UUID(c_id_str)

                cursor_cond = or_(
                    InsightAnalysis.generated_at < c_gen_at,
                    and_(
                        InsightAnalysis.generated_at == c_gen_at,
                        InsightAnalysis.id < c_id,
                    ),
                )
                conditions.append(cursor_cond)
            except (ValueError, TypeError, base64.binascii.Error):
                pass

        stmt = (
            select(InsightAnalysis)
            .options(
                selectinload(InsightAnalysis.recommended_resources).selectinload(
                    InsightRecommendedResource.resource
                )
            )
            .where(and_(*conditions))
            .order_by(desc(InsightAnalysis.generated_at), desc(InsightAnalysis.id))
            .limit(limit + 1)
        )

        result = await self.session.execute(stmt)
        insights = list(result.scalars().all())

        has_more = len(insights) > limit
        items = insights[:limit] if has_more else insights

        next_cursor = None
        if has_more and items:
            last = items[-1]
            gen_str = last.generated_at.isoformat()
            raw = f"{gen_str}|{str(last.id)}"
            next_cursor = base64.b64encode(raw.encode("utf-8")).decode("utf-8")

        return items, next_cursor, has_more, total_count

    async def create_insight(
        self, insight: InsightAnalysis
    ) -> InsightAnalysis:
        """Create and persist new insight analysis entity, returning re-queried entity with eager relationships."""
        self.session.add(insight)
        await self.session.commit()
        # Fetch back entity with preloaded selectinload relationships
        retrieved = await self.get_by_id(insight.id, insight.user_id)
        return retrieved or insight

    async def invalidate_user_insights(
        self, user_id: uuid.UUID, analysis_type: Optional[InsightAnalysisType] = None
    ) -> int:
        """Invalidate active cache by marking expires_at = now()."""
        now = datetime.now(timezone.utc)
        conditions = [
            InsightAnalysis.user_id == user_id,
            InsightAnalysis.expires_at > now,
        ]
        if analysis_type is not None:
            conditions.append(InsightAnalysis.analysis_type == analysis_type)

        stmt = select(InsightAnalysis).where(and_(*conditions))
        result = await self.session.execute(stmt)
        active_items = list(result.scalars().all())

        for item in active_items:
            item.expires_at = now
            item.status = InsightAnalysisStatus.EXPIRED

        if active_items:
            await self.session.commit()

        return len(active_items)
