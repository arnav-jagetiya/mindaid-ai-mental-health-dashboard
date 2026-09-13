from typing import Optional
from sqlalchemy import String, Boolean
from sqlalchemy.orm import Mapped, mapped_column, validates

from src.shared.database.base import Base
from src.shared.database.mixins import UUIDMixin, TimestampMixin
from src.features.auth.domain.constants import DEFAULT_TIMEZONE, MAX_EMAIL_LENGTH


class User(Base, UUIDMixin, TimestampMixin):
    """User SQLAlchemy ORM model."""

    __tablename__ = "users"

    email: Mapped[str] = mapped_column(
        String(MAX_EMAIL_LENGTH),
        unique=True,
        index=True,
        nullable=False,
    )
    full_name: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )
    password_hash: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )
    profile_picture_url: Mapped[Optional[str]] = mapped_column(
        String(1024),
        nullable=True,
    )
    timezone: Mapped[str] = mapped_column(
        String(64),
        default=DEFAULT_TIMEZONE,
        nullable=False,
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False,
    )
    is_email_verified: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )

    @validates("email")
    def validate_email(self, key: str, email: str) -> str:
        """Ensure all email addresses are normalized to lowercase prior to persistence."""
        if email:
            return email.strip().lower()
        return email
