import uuid
from datetime import datetime, timezone
from sqlalchemy import UUID, DateTime
from sqlalchemy.orm import Mapped, mapped_column


def utc_now() -> datetime:
    """Helper returning current timezone-aware UTC datetime."""
    return datetime.now(timezone.utc)


class UUIDMixin:
    """Mixin adding UUID primary key with uuid4 default."""

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
        index=True,
    )


class TimestampMixin:
    """Mixin adding UTC timezone-aware created_at and updated_at timestamps."""

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=utc_now,
        nullable=False,
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=utc_now,
        onupdate=utc_now,
        nullable=False,
    )


class AuditMixin:
    """Base mixin prepared for future audit trail expansion."""
    pass
