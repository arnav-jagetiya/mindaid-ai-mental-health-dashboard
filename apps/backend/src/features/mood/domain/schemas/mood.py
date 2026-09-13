import uuid
from datetime import date, datetime
from decimal import Decimal
from typing import Optional
from pydantic import BaseModel, Field, field_validator

from src.features.mood.domain.models.mood import MoodEntrySource
from src.features.mood.domain.constants import (
    MIN_MOOD_SCORE,
    MAX_MOOD_SCORE,
    MIN_ENERGY_LEVEL,
    MAX_ENERGY_LEVEL,
    MIN_STRESS_LEVEL,
    MAX_STRESS_LEVEL,
    MIN_SLEEP_HOURS,
    MAX_SLEEP_HOURS,
    MAX_NOTES_LENGTH,
)


class MoodEntryBase(BaseModel):
    entry_date: Optional[date] = None
    mood_score: int = Field(..., ge=MIN_MOOD_SCORE, le=MAX_MOOD_SCORE, description="Overall mood score (1-5)")
    energy_level: Optional[int] = Field(None, ge=MIN_ENERGY_LEVEL, le=MAX_ENERGY_LEVEL, description="Energy level (1-5)")
    stress_level: Optional[int] = Field(None, ge=MIN_STRESS_LEVEL, le=MAX_STRESS_LEVEL, description="Stress level (1-5)")
    sleep_hours: Optional[Decimal] = Field(None, description="Sleep duration in hours (0.0 to 24.0, 0.5h step)")
    source: MoodEntrySource = Field(default=MoodEntrySource.MANUAL, description="Entry origin source")
    notes: Optional[str] = Field(None, max_length=MAX_NOTES_LENGTH, description="Optional check-in notes (max 500 chars)")

    @field_validator("sleep_hours")

    def validate_sleep_hours(cls, v: Optional[Decimal]) -> Optional[Decimal]:
        if v is not None:
            if v < MIN_SLEEP_HOURS or v > MAX_SLEEP_HOURS:
                raise ValueError(f"Sleep hours must be between {MIN_SLEEP_HOURS} and {MAX_SLEEP_HOURS}.")
            # Check 0.5 hour increment step: (v * 2) % 1 == 0
            if (v * Decimal("2")) % Decimal("1") != Decimal("0"):
                raise ValueError("Sleep hours must be in 0.5-hour increments (e.g. 7.0, 7.5, 8.0).")
        return v

    @field_validator("notes")

    def validate_notes(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            v_stripped = v.strip()
            return v_stripped if v_stripped else None
        return None


class MoodEntryCreate(MoodEntryBase):
    pass


class MoodEntryUpdate(BaseModel):
    entry_date: Optional[date] = None
    mood_score: Optional[int] = Field(None, ge=MIN_MOOD_SCORE, le=MAX_MOOD_SCORE)
    energy_level: Optional[int] = Field(None, ge=MIN_ENERGY_LEVEL, le=MAX_ENERGY_LEVEL)
    stress_level: Optional[int] = Field(None, ge=MIN_STRESS_LEVEL, le=MAX_STRESS_LEVEL)
    sleep_hours: Optional[Decimal] = None
    source: Optional[MoodEntrySource] = None
    notes: Optional[str] = Field(None, max_length=MAX_NOTES_LENGTH)

    @field_validator("sleep_hours")

    def validate_sleep_hours(cls, v: Optional[Decimal]) -> Optional[Decimal]:
        if v is not None:
            if v < MIN_SLEEP_HOURS or v > MAX_SLEEP_HOURS:
                raise ValueError(f"Sleep hours must be between {MIN_SLEEP_HOURS} and {MAX_SLEEP_HOURS}.")
            if (v * Decimal("2")) % Decimal("1") != Decimal("0"):
                raise ValueError("Sleep hours must be in 0.5-hour increments (e.g. 7.0, 7.5, 8.0).")
        return v

    @field_validator("notes")

    def validate_notes(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            v_stripped = v.strip()
            return v_stripped if v_stripped else None
        return None


class MoodEntryRead(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    entry_date: date
    mood_score: int
    energy_level: Optional[int] = None
    stress_level: Optional[int] = None
    sleep_hours: Optional[Decimal] = None
    source: MoodEntrySource
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class MoodEntryPage(BaseModel):
    items: list[MoodEntryRead]
    next_cursor: Optional[str] = None
    has_more: bool = False
    total_count: int = 0
