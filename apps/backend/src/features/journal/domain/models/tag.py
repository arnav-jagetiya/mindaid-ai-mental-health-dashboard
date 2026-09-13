import uuid
from typing import TYPE_CHECKING
from sqlalchemy import Table, Column, String, ForeignKey, Index, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.shared.database.base import Base
from src.shared.database.mixins import UUIDMixin, TimestampMixin

if TYPE_CHECKING:
    from src.features.journal.domain.models.journal import JournalEntry


journal_entry_tags = Table(
    "journal_entry_tags",
    Base.metadata,
    Column(
        "journal_entry_id",
        UUID(as_uuid=True),
        ForeignKey("journal_entries.id", ondelete="CASCADE"),
        primary_key=True,
    ),
    Column(
        "tag_id",
        UUID(as_uuid=True),
        ForeignKey("tags.id", ondelete="CASCADE"),
        primary_key=True,
    ),
    Index("ix_journal_entry_tags_tag_id", "tag_id"),
)


class Tag(Base, UUIDMixin, TimestampMixin):
    """Normalized Tag model."""

    __tablename__ = "tags"

    name: Mapped[str] = mapped_column(
        String(50),
        unique=True,
        nullable=False,
        index=True,
        doc="Unique normalized tag name in lowercase",
    )

    # Relationships
    journal_entries: Mapped[list["JournalEntry"]] = relationship(
        "JournalEntry",
        secondary=journal_entry_tags,
        back_populates="tags",
    )
