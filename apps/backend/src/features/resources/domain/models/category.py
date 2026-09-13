from typing import Optional
from sqlalchemy import String, Integer, Boolean
from sqlalchemy.orm import Mapped, mapped_column

from src.shared.database.base import Base
from src.shared.database.mixins import UUIDMixin, TimestampMixin


class ResourceCategory(Base, UUIDMixin, TimestampMixin):
    """SQLAlchemy 2.x ORM Model representing a resource category."""

    __tablename__ = "resource_categories"

    name: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        unique=True,
        index=True,
    )

    display_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    icon: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True,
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
