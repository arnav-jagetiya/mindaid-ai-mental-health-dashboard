import uuid
from datetime import date, datetime
from typing import Optional, TYPE_CHECKING
from sqlalchemy import (
    UUID,
    String,
    Text,
    Integer,
    Boolean,
    Date,
    DateTime,
    ForeignKey,
    Index,
    func,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.shared.database.base import Base
from src.shared.database.mixins import UUIDMixin, TimestampMixin
from src.features.journal.domain.models.tag import journal_entry_tags

if TYPE_CHECKING:
    from src.features.journal.domain.models.tag import Tag
    from src.features.auth.domain.models.user import User


class JournalEntry(Base, UUIDMixin, TimestampMixin):
    """JournalEntry SQLAlchemy 2.x ORM Model."""

    __tablename__ = "journal_entries"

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
        doc="User-intended date for entry (calendar & trend analytics)",
    )

    title: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True,
        doc="Optional title for the journal entry",
    )

    content: Mapped[str] = mapped_column(
        Text,
        nullable=False,
        doc="Mandatory journal entry body content",
    )

    mood_score: Mapped[Optional[int]] = mapped_column(
        Integer,
        nullable=True,
        doc="Optional self-reported mood score (1 to 5 scale)",
    )

    word_count: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        doc="Computed word count stored on entry create/update",
    )

    is_deleted: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False,
        doc="Soft delete flag",
    )

    deleted_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        doc="Timestamp when soft-deleted",
    )

    # Relationships
    user: Mapped["User"] = relationship("User", backref="journal_entries")
    tags: Mapped[list["Tag"]] = relationship(
        "Tag",
        secondary=journal_entry_tags,
        back_populates="journal_entries",
        lazy="selectin",
    )

    __table_args__ = (
        Index(
            "ix_journal_entries_user_entry_date",
            "user_id",
            text("entry_date DESC"),
            text("created_at DESC"),
        ),
        Index("ix_journal_entries_user_deleted", "user_id", "is_deleted"),
        Index(
            "ix_journal_entries_fts",
            func.to_tsvector(text("'simple'"), func.coalesce(title, "") + " " + content),
            postgresql_using="gin",
        ),
    )
