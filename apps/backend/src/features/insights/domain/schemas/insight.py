import uuid
from datetime import date, datetime
from typing import Optional, Any
from pydantic import BaseModel, ConfigDict, Field

from src.features.insights.domain.models.insight import (
    InsightAnalysisType,
    InsightRiskLevel,
    InsightAnalysisStatus,
)


class RecommendedResourceRead(BaseModel):
    resource_id: uuid.UUID
    slug: Optional[str] = None
    title: Optional[str] = None
    relevance_score: float
    recommendation_reason: Optional[str] = None
    display_order: int

    model_config = ConfigDict(from_attributes=True)


class InsightAnalysisRead(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    analysis_type: InsightAnalysisType
    status: InsightAnalysisStatus
    risk_level: InsightRiskLevel
    period_start: date
    period_end: date
    analysis_payload: dict[str, Any]
    confidence_score: float
    provider_name: str
    model_name: str
    model_version: str
    prompt_version: str
    recommended_resources: list[RecommendedResourceRead] = []
    generated_at: datetime
    expires_at: datetime
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class InsightAnalysisPage(BaseModel):
    items: list[InsightAnalysisRead]
    next_cursor: Optional[str] = None
    has_more: bool = False
    total_count: int = 0


class GenerateInsightRequest(BaseModel):
    analysis_type: InsightAnalysisType = InsightAnalysisType.WEEKLY_SUMMARY
    period_days: int = Field(7, ge=1, le=90)
