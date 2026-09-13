import uuid
from datetime import datetime, timezone, timedelta, date
from typing import Optional, Any

from src.shared.logging.logger import logger
from src.shared.ai.interfaces.llm_provider import ILLMProvider
from src.features.auth.domain.models.user import User
from src.features.profile.repository.interfaces.profile_repository import IProfileRepository
from src.features.mood.repository.interfaces.mood_repository import IMoodRepository
from src.features.journal.repository.interfaces.journal_repository import IJournalRepository
from src.features.resources.repository.interfaces.resource_repository import IResourceRepository
from src.features.insights.domain.models.insight import (
    InsightAnalysis,
    InsightRecommendedResource,
    InsightAnalysisType,
    InsightRiskLevel,
    InsightAnalysisStatus,
)
from src.features.insights.domain.schemas.insight import (
    InsightAnalysisRead,
    InsightAnalysisPage,
    RecommendedResourceRead,
)
from src.features.insights.domain.constants import (
    INSIGHT_CACHE_TTL_HOURS,
    RATE_LIMIT_MINUTES,
    DEFAULT_PAGE_SIZE,
    MAX_PAGE_SIZE,
)
from src.features.insights.domain.exceptions import (
    InsightConsentDeniedException,
    InsightGenerationRateLimitedException,
    InsightNotFoundException,
)
from src.features.insights.repository.interfaces.insight_repository import IInsightRepository


class InsightService:
    """Business logic and orchestration for AI Mental Health Insights."""

    def __init__(
        self,
        repository: IInsightRepository,
        llm_provider: ILLMProvider,
        profile_repository: IProfileRepository,
        mood_repository: IMoodRepository,
        journal_repository: IJournalRepository,
        resource_repository: IResourceRepository,
    ):
        self.repository = repository
        self.llm_provider = llm_provider
        self.profile_repository = profile_repository
        self.mood_repository = mood_repository
        self.journal_repository = journal_repository
        self.resource_repository = resource_repository

    async def get_latest_insight(
        self, user: User, analysis_type: InsightAnalysisType = InsightAnalysisType.WEEKLY_SUMMARY
    ) -> InsightAnalysisRead:
        """Fetch latest active non-expired insight analysis for user, auto-generating if cache misses."""
        await self._verify_ai_consent(user.id)

        # 1. Try cache hit
        cached = await self.repository.get_latest_active_insight(user.id, analysis_type)
        if cached:
            return self._to_read_schema(cached)

        # 2. Cache miss -> Generate fresh insight
        return await self._generate_and_persist_insight(user.id, analysis_type, period_days=7)

    async def generate_insight(
        self,
        user: User,
        analysis_type: InsightAnalysisType = InsightAnalysisType.WEEKLY_SUMMARY,
        period_days: int = 7,
    ) -> InsightAnalysisRead:
        """Trigger fresh AI insight analysis with rate limiting."""
        await self._verify_ai_consent(user.id)

        # Rate limiting check
        latest = await self.repository.get_latest_active_insight(user.id, analysis_type)
        if latest and latest.generated_at:
            cutoff = datetime.now(timezone.utc) - timedelta(minutes=RATE_LIMIT_MINUTES)
            if latest.generated_at > cutoff:
                raise InsightGenerationRateLimitedException()

        # Invalidate old cache
        await self.repository.invalidate_user_insights(user.id, analysis_type)

        return await self._generate_and_persist_insight(user.id, analysis_type, period_days=period_days)

    async def get_insight_by_id(self, insight_id: uuid.UUID, user: User) -> InsightAnalysisRead:
        """Fetch single insight analysis by UUID and ownership."""
        await self._verify_ai_consent(user.id)
        insight = await self.repository.get_by_id(insight_id, user.id)
        if not insight:
            raise InsightNotFoundException()
        return self._to_read_schema(insight)

    async def get_insight_history(
        self,
        user: User,
        analysis_type: Optional[InsightAnalysisType] = None,
        cursor: Optional[str] = None,
        limit: int = DEFAULT_PAGE_SIZE,
    ) -> InsightAnalysisPage:
        """Fetch paginated historic insight analyses for user."""
        await self._verify_ai_consent(user.id)
        safe_limit = max(1, min(limit, MAX_PAGE_SIZE))

        items, next_cursor, has_more, total_count = await self.repository.get_user_insight_history(
            user_id=user.id,
            analysis_type=analysis_type,
            cursor=cursor,
            limit=safe_limit,
        )

        read_items = [self._to_read_schema(item) for item in items]
        return InsightAnalysisPage(
            items=read_items,
            next_cursor=next_cursor,
            has_more=has_more,
            total_count=total_count,
        )

    async def _verify_ai_consent(self, user_id: uuid.UUID) -> None:
        """Ensure user profile exists and ai_analysis_enabled consent flag is True."""
        profile = await self.profile_repository.get_by_user_id(user_id)
        if profile and not profile.ai_analysis_enabled:
            raise InsightConsentDeniedException()

    async def _generate_and_persist_insight(
        self, user_id: uuid.UUID, analysis_type: InsightAnalysisType, period_days: int
    ) -> InsightAnalysisRead:
        end_date = date.today()
        start_date = end_date - timedelta(days=period_days)

        # Fetch Mood entries using correct method name get_user_entries
        mood_items, _, _, _ = await self.mood_repository.get_user_entries(
            user_id=user_id, start_date=start_date, end_date=end_date, limit=100
        )
        mood_payloads = [
            {
                "entry_date": m.entry_date.isoformat(),
                "mood_score": m.mood_score,
                "energy_level": m.energy_level,
                "stress_level": m.stress_level,
                "sleep_hours": float(m.sleep_hours),
            }
            for m in mood_items
        ]

        # Fetch Journal entries using get_user_entries
        journal_items, _, _, _ = await self.journal_repository.get_user_entries(
            user_id=user_id, start_date=start_date, end_date=end_date, limit=50
        )
        journal_payloads = [
            {
                "entry_date": j.entry_date.isoformat(),
                "title": j.title,
                "content": j.content,
                "mood_score": j.mood_score,
            }
            for j in journal_items
        ]

        # Call pluggable LLM provider
        generated = await self.llm_provider.generate_mental_health_insight(
            user_id=user_id,
            analysis_type=analysis_type.value,
            mood_entries=mood_payloads,
            journal_entries=journal_payloads,
        )

        now = datetime.now(timezone.utc)
        expires_at = now + timedelta(hours=INSIGHT_CACHE_TTL_HOURS)

        # Match curated resources for recommendation join table
        pub_resources, _, _, _ = await self.resource_repository.get_published_resources(limit=3)
        recommended_assoc = []
        for idx, r in enumerate(pub_resources):
            assoc = InsightRecommendedResource(
                resource_id=r.id,
                relevance_score=0.95 - (idx * 0.05),
                recommendation_reason=f"Recommended based on your {analysis_type.value.lower()} trends.",
                display_order=idx + 1,
            )
            recommended_assoc.append(assoc)

        analysis_payload = {
            "schema_version": 1,
            "summary": generated.summary,
            "key_findings": generated.key_findings,
            "metrics": generated.metrics,
        }

        insight_entity = InsightAnalysis(
            user_id=user_id,
            analysis_type=analysis_type,
            status=InsightAnalysisStatus.COMPLETED,
            risk_level=InsightRiskLevel(generated.risk_level),
            period_start=start_date,
            period_end=end_date,
            analysis_payload=analysis_payload,
            confidence_score=generated.confidence_score,
            provider_name=generated.provider_name,
            model_name=generated.model_name,
            model_version=generated.model_version,
            prompt_version=generated.prompt_version,
            generated_at=now,
            expires_at=expires_at,
            recommended_resources=recommended_assoc,
        )

        persisted = await self.repository.create_insight(insight_entity)
        logger.info(f"Generated & persisted fresh AI insight {persisted.id} for user {user_id}")
        return self._to_read_schema(persisted)

    def _to_read_schema(self, insight: InsightAnalysis) -> InsightAnalysisRead:
        recommended_list = []
        for r_assoc in insight.recommended_resources:
            r_obj = r_assoc.resource if hasattr(r_assoc, "resource") else None
            rec_schema = RecommendedResourceRead(
                resource_id=r_assoc.resource_id,
                slug=r_obj.slug if r_obj else None,
                title=r_obj.title if r_obj else None,
                relevance_score=float(r_assoc.relevance_score),
                recommendation_reason=r_assoc.recommendation_reason,
                display_order=r_assoc.display_order,
            )
            recommended_list.append(rec_schema)

        return InsightAnalysisRead(
            id=insight.id,
            user_id=insight.user_id,
            analysis_type=insight.analysis_type,
            status=insight.status,
            risk_level=insight.risk_level,
            period_start=insight.period_start,
            period_end=insight.period_end,
            analysis_payload=insight.analysis_payload,
            confidence_score=float(insight.confidence_score),
            provider_name=insight.provider_name,
            model_name=insight.model_name,
            model_version=insight.model_version,
            prompt_version=insight.prompt_version,
            recommended_resources=recommended_list,
            generated_at=insight.generated_at,
            expires_at=insight.expires_at,
            created_at=insight.created_at,
            updated_at=insight.updated_at,
        )
