import uuid
from typing import Any, Optional

from src.shared.ai.interfaces.llm_provider import (
    ILLMProvider,
    GeneratedInsightPayload,
    RecommendedResourcePayload,
)


class MockLLMProvider(ILLMProvider):
    """Deterministic offline mock LLM provider for testing without external API keys."""

    async def generate_mental_health_insight(
        self,
        user_id: uuid.UUID,
        analysis_type: str,
        mood_entries: list[dict[str, Any]],
        journal_entries: list[dict[str, Any]],
        user_profile: Optional[dict[str, Any]] = None,
    ) -> GeneratedInsightPayload:
        total_moods = len(mood_entries)
        avg_mood = (
            sum(m.get("mood_score", 3) for m in mood_entries) / total_moods
            if total_moods > 0
            else 3.5
        )
        avg_sleep = (
            sum(float(m.get("sleep_hours", 7.0)) for m in mood_entries) / total_moods
            if total_moods > 0
            else 7.0
        )
        avg_stress = (
            sum(m.get("stress_level", 2) for m in mood_entries) / total_moods
            if total_moods > 0
            else 2.0
        )

        risk_level = "LOW"
        if avg_stress >= 4.0 or avg_mood <= 2.0:
            risk_level = "ELEVATED"
        elif avg_stress >= 3.0 or avg_mood <= 3.0:
            risk_level = "MODERATE"

        summary = (
            f"Over the analyzed period, your average mood score was {avg_mood:.1f}/5 with "
            f"an average sleep duration of {avg_sleep:.1f} hours and stress level of {avg_stress:.1f}/5. "
            f"Your journal reflections show consistent emotional awareness."
        )

        key_findings = [
            f"Logged {total_moods} mood check-ins and {len(journal_entries)} journal entries.",
            f"Average sleep of {avg_sleep:.1f} hours correlates with stable daytime energy.",
            f"Stress levels remained manageable at {avg_stress:.1f}/5.",
        ]

        metrics = {
            "average_mood_score": round(avg_mood, 2),
            "average_sleep_hours": round(avg_sleep, 2),
            "average_stress_level": round(avg_stress, 2),
            "total_journal_entries": len(journal_entries),
            "total_mood_checkins": total_moods,
            "sentiment_polarity": 0.35 if avg_mood >= 3.5 else -0.15,
        }

        return GeneratedInsightPayload(
            summary=summary,
            key_findings=key_findings,
            metrics=metrics,
            risk_level=risk_level,
            confidence_score=0.95,
            provider_name="MOCK_AI",
            model_name="mock-mental-health-v1",
            model_version="1.0.0",
            prompt_version="v1.0.0",
            recommended_resources=[],  # Populated by InsightService matching available resources
        )
