import uuid
from datetime import date, datetime
from typing import Optional
from pydantic import BaseModel, Field


class TrendMetric(BaseModel):
    average: Optional[float] = None
    latest: Optional[float] = None
    trend: str = Field(default="insufficient_data", description="up|down|stable|insufficient_data")
    count: int = 0


class ActivityEntry(BaseModel):
    type: str = Field(description="mood_checkin|journal_entry")
    title: Optional[str] = None
    preview: Optional[str] = None
    score: Optional[float] = None
    timestamp: datetime
    date: date


class DashboardSummary(BaseModel):
    period_start: date
    period_end: date
    mood: TrendMetric = Field(default_factory=TrendMetric)
    stress: TrendMetric = Field(default_factory=TrendMetric)
    energy: TrendMetric = Field(default_factory=TrendMetric)
    sleep_avg_hours: Optional[float] = None
    journal_count: int = 0
    mood_count: int = 0
    streak_days: int = 0
    recent_activity: list[ActivityEntry] = Field(default_factory=list)
    mood_chart_data: list[dict] = Field(default_factory=list, description="Date-sorted mood entries for chart")
