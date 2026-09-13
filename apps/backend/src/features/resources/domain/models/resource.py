import uuid
from datetime import datetime
from enum import Enum
from typing import Optional
from sqlalchemy import (
    Column,
    String,
    Text,
    Integer,
    Boolean,
    DateTime,
    ForeignKey,
    Table,
    Index,
    text,
    func,
    Enum as SQLEnum,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.shared.database.base import Base
from src.shared.database.mixins import UUIDMixin, TimestampMixin


class ResourceContentType(str, Enum):
    ARTICLE = "ARTICLE"
    VIDEO = "VIDEO"
    HELPLINE = "HELPLINE"
    EXERCISE = "EXERCISE"
    MEDITATION = "MEDITATION"


class ResourceSource(str, Enum):
    OFFICIAL = "OFFICIAL"
    WHO = "WHO"
    NIMHANS = "NIMHANS"
    INTERNAL = "INTERNAL"
    AI = "AI"


# Many-to-Many join table between resources and resource_tags
resource_tags = Table(
    "resource_tags",
    Base.metadata,
    Column(
        "resource_id",
        UUID(as_uuid=True),
        ForeignKey("resources.id", ondelete="CASCADE"),
        primary_key=True,
    ),
    Column(
        "tag_id",
        UUID(as_uuid=True),
        ForeignKey("resource_tag_master.id", ondelete="CASCADE"),
        primary_key=True,
    ),
)


class ResourceTag(Base, UUIDMixin, TimestampMixin):
    """SQLAlchemy 2.x ORM Model representing a normalized resource tag."""

    __tablename__ = "resource_tag_master"

    name: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        unique=True,
        index=True,
    )


class Resource(Base, UUIDMixin, TimestampMixin):
    """SQLAlchemy 2.x ORM Model representing a curated mental health resource."""

    __tablename__ = "resources"

    category_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("resource_categories.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )

    slug: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
        unique=True,
        index=True,
    )

    title: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    description: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    content_type: Mapped[ResourceContentType] = mapped_column(
        SQLEnum(ResourceContentType, name="resource_content_type_enum"),
        nullable=False,
    )

    source: Mapped[ResourceSource] = mapped_column(
        SQLEnum(ResourceSource, name="resource_source_enum"),
        nullable=False,
        default=ResourceSource.OFFICIAL,
    )

    url: Mapped[Optional[str]] = mapped_column(
        String(500),
        nullable=True,
    )

    language: Mapped[str] = mapped_column(
        String(10),
        nullable=False,
        default="en",
    )

    estimated_read_time_minutes: Mapped[Optional[int]] = mapped_column(
        Integer,
        nullable=True,
    )

    thumbnail_url: Mapped[Optional[str]] = mapped_column(
        String(500),
        nullable=True,
    )

    is_featured: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False,
    )

    display_order: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=True,
    )

    published_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        default=None,
    )

    # Relationships
    category = relationship("ResourceCategory", backref="resources")
    tags = relationship("ResourceTag", secondary=resource_tags, backref="resources")

    __table_args__ = (
        Index("ix_resources_category_id", "category_id"),
        Index(
            "ix_resources_published",
            "is_active",
            published_at.desc(),
            "display_order",
        ),
        Index(
            "ix_resources_fts",
            func.to_tsvector(text("'simple'"), func.coalesce(title, "") + " " + description),
            postgresql_using="gin",
        ),
    )
