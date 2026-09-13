from abc import ABC, abstractmethod
import uuid
from dataclasses import dataclass, field
from typing import Any, Optional


@dataclass
class RecommendedResourcePayload:
    resource_id: uuid.UUID
    relevance_score: float
    recommendation_reason: str
    display_order: int = 0


@dataclass
class GeneratedInsightPayload:
    summary: str
    key_findings: list[str]
    metrics: dict[str, Any]
    risk_level: str  # "LOW", "MODERATE", "ELEVATED", "CRITICAL"
    confidence_score: float  # 0.00 to 1.00
    provider_name: str
    model_name: str
    model_version: str
    prompt_version: str = "v1.0.0"
    recommended_resources: list[RecommendedResourcePayload] = field(default_factory=list)


class ILLMProvider(ABC):
    """Abstract interface contract for pluggable LLM providers."""

    @abstractmethod
    async def generate_mental_health_insight(
        self,
        user_id: uuid.UUID,
        analysis_type: str,
        mood_entries: list[dict[str, Any]],
        journal_entries: list[dict[str, Any]],
        user_profile: Optional[dict[str, Any]] = None,
    ) -> GeneratedInsightPayload:
        """Generate structured AI mental health analysis payload."""
        ...
