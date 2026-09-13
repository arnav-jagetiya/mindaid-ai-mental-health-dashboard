import uuid
from datetime import date, datetime
from enum import Enum
from typing import Optional, Any
from sqlalchemy import (
    Column,
    String,
    Date,
    Numeric,
    Integer,
    DateTime,
    ForeignKey,
    Table,
    Index,
    text,
    Enum as SQLEnum,
)
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.shared.database.base import Base
from src.shared.database.mixins import UUIDMixin, TimestampMixin


class InsightAnalysisType(str, Enum):
    MOOD_TREND = "MOOD_TREND"
    JOURNAL_SENTIMENT = "JOURNAL_SENTIMENT"
    BURNOUT_RISK = "BURNOUT_RISK"
    STRESS_PATTERN = "STRESS_PATTERN"
    SLEEP_CORRELATION = "SLEEP_CORRELATION"
    WEEKLY_SUMMARY = "WEEKLY_SUMMARY"
    MONTHLY_SUMMARY = "MONTHLY_SUMMARY"
    BEHAVIOR_CHANGE = "BEHAVIOR_CHANGE"


class InsightRiskLevel(str, Enum):
    LOW = "LOW"
    MODERATE = "MODERATE"
    ELEVATED = "ELEVATED"
    CRITICAL = "CRITICAL"


class InsightAnalysisStatus(str, Enum):
    PENDING = "PENDING"
    GENERATING = "GENERATING"
    COMPLETED = "COMPLETED"
    FAILED = "FAILED"
    EXPIRED = "EXPIRED"


# Normalized Join Table for Recommended Resources
insight_recommended_resources = Table(
    "insight_recommended_resources",
    Base.metadata,
    Column(
        "insight_id",
        UUID(as_uuid=True),
        ForeignKey("insight_analyses.id", ondelete="CASCADE"),
        primary_key=True,
    ),
    Column(
        "resource_id",
        UUID(as_uuid=True),
        ForeignKey("resources.id", ondelete="CASCADE"),
        primary_key=True,
    ),
    Column(
        "relevance_score",
        Numeric(3, 2),
        nullable=False,
        default=1.00,
    ),
    Column(
        "recommendation_reason",
        String(255),
        nullable=True,
    ),
    Column(
        "display_order",
        Integer,
        nullable=False,
        default=0,
    ),
)


class InsightRecommendedResource(Base):
    """Association model linking insight analyses to recommended resources."""

    __table__ = insight_recommended_resources

    resource = relationship("Resource")


class InsightAnalysis(Base, UUIDMixin, TimestampMixin):
    """SQLAlchemy 2.x ORM Model representing AI generated mental health insights."""

    __tablename__ = "insight_analyses"

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    analysis_type: Mapped[InsightAnalysisType] = mapped_column(
        SQLEnum(InsightAnalysisType, name="insight_analysis_type_enum"),
        nullable=False,
        default=InsightAnalysisType.WEEKLY_SUMMARY,
    )

    status: Mapped[InsightAnalysisStatus] = mapped_column(
        SQLEnum(InsightAnalysisStatus, name="insight_analysis_status_enum"),
        nullable=False,
        default=InsightAnalysisStatus.COMPLETED,
    )

    risk_level: Mapped[InsightRiskLevel] = mapped_column(
        SQLEnum(InsightRiskLevel, name="insight_risk_level_enum"),
        nullable=False,
        default=InsightRiskLevel.LOW,
    )

    period_start: Mapped[date] = mapped_column(
        Date,
        nullable=False,
    )

    period_end: Mapped[date] = mapped_column(
        Date,
        nullable=False,
    )

    analysis_payload: Mapped[dict[str, Any]] = mapped_column(
        JSONB,
        nullable=False,
    )

    confidence_score: Mapped[float] = mapped_column(
        Numeric(3, 2),
        nullable=False,
        default=0.95,
    )

    provider_name: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
    )

    model_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    model_version: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
    )

    prompt_version: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="v1.0.0",
    )

    generated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=text("now()"),
    )

    expires_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )

    # Relationships
    user = relationship("User", backref="insight_analyses")
    recommended_resources = relationship(
        "InsightRecommendedResource",
        cascade="all, delete-orphan",
        order_by="InsightRecommendedResource.display_order",
    )

    __table_args__ = (
        Index(
            "ix_insight_user_active",
            "user_id",
            "analysis_type",
            expires_at.desc(),
            postgresql_where=text("status = 'COMPLETED'"),
        ),
        Index(
            "ix_insight_user_history",
            "user_id",
            generated_at.desc(),
        ),
    )
