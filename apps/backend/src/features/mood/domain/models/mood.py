import uuid
from datetime import date, datetime
from enum import Enum
from typing import Optional
from sqlalchemy import (
    Column,
    String,
    Integer,
    Numeric,
    Boolean,
    Date,
    DateTime,
    ForeignKey,
    Index,
    CheckConstraint,
    Enum as SQLEnum,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.shared.database.base import Base
from src.shared.database.mixins import UUIDMixin, TimestampMixin


class MoodEntrySource(str, Enum):
    MANUAL = "MANUAL"
    AI = "AI"
    IMPORT = "IMPORT"


class MoodEntry(Base, UUIDMixin, TimestampMixin):
    """SQLAlchemy 2.x ORM Model representing a user's daily mood check-in."""

    __tablename__ = "mood_entries"

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    entry_date: Mapped[date] = mapped_column(
        Date,
        nullable=False,
        default=date.today,
    )

    mood_score: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    energy_level: Mapped[Optional[int]] = mapped_column(
        Integer,
        nullable=True,
    )

    stress_level: Mapped[Optional[int]] = mapped_column(
        Integer,
        nullable=True,
    )

    sleep_hours: Mapped[Optional[float]] = mapped_column(
        Numeric(3, 1),
        nullable=True,
    )

    source: Mapped[MoodEntrySource] = mapped_column(
        SQLEnum(MoodEntrySource, name="mood_entry_source_enum"),
        nullable=False,
        default=MoodEntrySource.MANUAL,
    )

    notes: Mapped[Optional[str]] = mapped_column(
        String(500),
        nullable=True,
    )

    is_deleted: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False,
    )

    deleted_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    # Relationships
    user = relationship("User", backref="mood_entries")

    __table_args__ = (
        Index(
            "ix_mood_entries_user_entry_date",
            "user_id",
            entry_date.desc(),
            "created_at",
        ),
        Index("ix_mood_entries_user_deleted", "user_id", "is_deleted"),
        Index(
            "uq_mood_entries_user_date_active",
            "user_id",
            "entry_date",
            unique=True,
            postgresql_where=(is_deleted == False),
        ),
        CheckConstraint(
            "mood_score >= 1 AND mood_score <= 5",
            name="chk_mood_entries_mood_score",
        ),
        CheckConstraint(
            "energy_level IS NULL OR (energy_level >= 1 AND energy_level <= 5)",
            name="chk_mood_entries_energy_level",
        ),
        CheckConstraint(
            "stress_level IS NULL OR (stress_level >= 1 AND stress_level <= 5)",
            name="chk_mood_entries_stress_level",
        ),
        CheckConstraint(
            "sleep_hours IS NULL OR (sleep_hours >= 0.0 AND sleep_hours <= 24.0)",
            name="chk_mood_entries_sleep_hours",
        ),
    )
