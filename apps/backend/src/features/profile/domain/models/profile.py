import uuid
from datetime import time
from enum import Enum
from typing import Optional
from sqlalchemy import (
    String,
    Boolean,
    Time,
    ForeignKey,
    Index,
    text,
    Enum as SQLEnum,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.shared.database.base import Base
from src.shared.database.mixins import TimestampMixin


class PreferredTheme(str, Enum):
    LIGHT = "LIGHT"
    DARK = "DARK"
    SYSTEM = "SYSTEM"


class UserProfile(Base, TimestampMixin):
    """SQLAlchemy 2.x ORM Model representing a user profile with 1:1 user binding."""

    __tablename__ = "user_profiles"

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        primary_key=True,
    )

    first_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    last_name: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True,
    )

    bio: Mapped[Optional[str]] = mapped_column(
        String(250),
        nullable=True,
    )

    avatar_url: Mapped[Optional[str]] = mapped_column(
        String(500),
        nullable=True,
    )

    timezone: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        default="UTC",
    )

    preferred_language: Mapped[str] = mapped_column(
        String(10),
        nullable=False,
        default="en",
    )

    onboarding_completed: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False,
    )

    notifications_enabled: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=True,
    )

    daily_journal_reminder: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=True,
    )

    daily_mood_reminder: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=True,
    )

    reminder_time: Mapped[time] = mapped_column(
        Time,
        nullable=False,
        default=time(20, 0, 0),
    )

    ai_analysis_enabled: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=True,
    )

    anonymous_analytics_enabled: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=True,
    )

    preferred_theme: Mapped[PreferredTheme] = mapped_column(
        SQLEnum(PreferredTheme, name="preferred_theme_enum"),
        nullable=False,
        default=PreferredTheme.SYSTEM,
    )

    # Relationship to User model
    user = relationship("User", backref="profile", uselist=False)

    __table_args__ = (
        Index(
            "ix_user_profiles_reminders",
            "notifications_enabled",
            "reminder_time",
            postgresql_where=text("notifications_enabled = TRUE"),
        ),
    )
