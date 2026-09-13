import uuid
from datetime import date, datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field, field_validator

from src.features.journal.domain.constants import (
    MIN_MOOD_SCORE,
    MAX_MOOD_SCORE,
    MAX_TAGS_PER_ENTRY,
    MAX_TAG_LENGTH,
    MAX_TITLE_LENGTH,
)
from src.features.journal.domain.schemas.tag import TagRead


class JournalCreate(BaseModel):
    """Request schema for creating a new journal entry."""

    entry_date: Optional[date] = Field(
        default=None,
        description="Optional user-intended entry date (defaults to today)",
        example="2026-07-24",
    )
    title: Optional[str] = Field(
        default=None,
        max_length=MAX_TITLE_LENGTH,
        description="Optional title for the journal entry",
        example="Reflecting on a productive morning",
    )
    content: str = Field(
        ...,
        min_length=1,
        description="Mandatory journal entry body content",
        example="Felt focused and calm today while working on backend architecture.",
    )
    mood_score: Optional[int] = Field(
        default=None,
        ge=MIN_MOOD_SCORE,
        le=MAX_MOOD_SCORE,
        description="Optional mood rating on a 1 (poor) to 5 (great) scale",
        example=4,
    )
    tags: Optional[list[str]] = Field(
        default_factory=list,
        description="Optional list of tags",
        example=["mindfulness", "work"],
    )

    @field_validator("title", mode="after")
    @classmethod
    def sanitize_title(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            trimmed = v.strip()
            return trimmed if trimmed else None
        return None

    @field_validator("content", mode="after")
    @classmethod
    def sanitize_content(cls, v: str) -> str:
        trimmed = v.strip()
        if not trimmed:
            raise ValueError("Journal content cannot be blank or whitespace only.")
        return trimmed

    @field_validator("tags", mode="after")
    @classmethod
    def sanitize_tags(cls, v: Optional[list[str]]) -> list[str]:
        if not v:
            return []
        if len(v) > MAX_TAGS_PER_ENTRY:
            raise ValueError(f"Maximum {MAX_TAGS_PER_ENTRY} tags allowed per entry.")
        sanitized = []
        seen = set()
        for tag in v:
            if isinstance(tag, str):
                t = tag.strip().lower()
                if t:
                    if len(t) > MAX_TAG_LENGTH:
                        raise ValueError(f"Tag length must not exceed {MAX_TAG_LENGTH} characters.")
                    if t not in seen:
                        seen.add(t)
                        sanitized.append(t)
        return sanitized


class JournalUpdate(BaseModel):
    """Request schema for updating an existing journal entry."""

    entry_date: Optional[date] = Field(default=None)
    title: Optional[str] = Field(default=None, max_length=MAX_TITLE_LENGTH)
    content: Optional[str] = Field(default=None, min_length=1)
    mood_score: Optional[int] = Field(default=None, ge=MIN_MOOD_SCORE, le=MAX_MOOD_SCORE)
    tags: Optional[list[str]] = Field(default=None)

    @field_validator("title", mode="after")
    @classmethod
    def sanitize_title(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            trimmed = v.strip()
            return trimmed if trimmed else None
        return None

    @field_validator("content", mode="after")
    @classmethod
    def sanitize_content(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            trimmed = v.strip()
            if not trimmed:
                raise ValueError("Journal content cannot be blank or whitespace only.")
            return trimmed
        return None

    @field_validator("tags", mode="after")
    @classmethod
    def sanitize_tags(cls, v: Optional[list[str]]) -> Optional[list[str]]:
        if v is None:
            return None
        if len(v) > MAX_TAGS_PER_ENTRY:
            raise ValueError(f"Maximum {MAX_TAGS_PER_ENTRY} tags allowed per entry.")
        sanitized = []
        seen = set()
        for tag in v:
            if isinstance(tag, str):
                t = tag.strip().lower()
                if t:
                    if len(t) > MAX_TAG_LENGTH:
                        raise ValueError(f"Tag length must not exceed {MAX_TAG_LENGTH} characters.")
                    if t not in seen:
                        seen.add(t)
                        sanitized.append(t)
        return sanitized


class JournalRead(BaseModel):
    """Response schema for a complete journal entry."""

    id: uuid.UUID
    user_id: uuid.UUID
    entry_date: date
    title: Optional[str]
    content: str
    mood_score: Optional[int]
    word_count: int
    tags: list[TagRead] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class PaginatedJournalsResponse(BaseModel):
    """Paginated response containing list of journal entries and cursor token."""

    items: list[JournalRead]
    next_cursor: Optional[str] = Field(default=None, description="Opaque cursor token for next page")
    has_more: bool = Field(default=False, description="Flag indicating if more records exist")
    total_count: int = Field(default=0, description="Total matching active records for query")
