from abc import ABC, abstractmethod
import uuid
from typing import Optional, Tuple

from src.features.insights.domain.models.insight import (
    InsightAnalysis,
    InsightAnalysisType,
)


class IInsightRepository(ABC):
    """Interface for InsightAnalysis persistence repository."""

    @abstractmethod
    async def get_latest_active_insight(
        self, user_id: uuid.UUID, analysis_type: InsightAnalysisType
    ) -> Optional[InsightAnalysis]:
        """Fetch latest active non-expired completed insight analysis for a user."""
        ...

    @abstractmethod
    async def get_by_id(
        self, insight_id: uuid.UUID, user_id: uuid.UUID
    ) -> Optional[InsightAnalysis]:
        """Fetch single insight analysis by UUID and user ownership."""
        ...

    @abstractmethod
    async def get_user_insight_history(
        self,
        user_id: uuid.UUID,
        analysis_type: Optional[InsightAnalysisType] = None,
        cursor: Optional[str] = None,
        limit: int = 20,
    ) -> Tuple[list[InsightAnalysis], Optional[str], bool, int]:
        """Fetch paginated historic insight analyses for a user."""
        ...

    @abstractmethod
    async def create_insight(
        self, insight: InsightAnalysis
    ) -> InsightAnalysis:
        """Create and persist new insight analysis entity."""
        ...

    @abstractmethod
    async def invalidate_user_insights(
        self, user_id: uuid.UUID, analysis_type: Optional[InsightAnalysisType] = None
    ) -> int:
        """Invalidate active cache by marking expires_at = now()."""
        ...
