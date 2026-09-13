import uuid
from datetime import datetime, time
from typing import Optional
from pydantic import BaseModel, Field, ConfigDict, computed_field

from src.features.profile.domain.models.profile import PreferredTheme


class UserProfileRead(BaseModel):
    user_id: uuid.UUID
    first_name: str
    last_name: Optional[str] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = None
    timezone: str
    preferred_language: str
    onboarding_completed: bool
    notifications_enabled: bool
    daily_journal_reminder: bool
    daily_mood_reminder: bool
    reminder_time: time
    ai_analysis_enabled: bool
    anonymous_analytics_enabled: bool
    preferred_theme: PreferredTheme
    created_at: datetime
    updated_at: datetime

    @computed_field
    def display_name(self) -> str:
        if self.last_name and self.last_name.strip():
            return f"{self.first_name} {self.last_name}".strip()
        return self.first_name

    model_config = ConfigDict(from_attributes=True)


class UserProfileUpdate(BaseModel):
    first_name: Optional[str] = Field(None, min_length=1, max_length=100)
    last_name: Optional[str] = Field(None, max_length=100)
    bio: Optional[str] = Field(None, max_length=250)
    avatar_url: Optional[str] = Field(None, max_length=500)
    timezone: Optional[str] = Field(None, max_length=50)
    preferred_language: Optional[str] = Field(None, max_length=10)


class PreferencesUpdate(BaseModel):
    preferred_theme: Optional[PreferredTheme] = None
    ai_analysis_enabled: Optional[bool] = None
    anonymous_analytics_enabled: Optional[bool] = None


class NotificationsUpdate(BaseModel):
    notifications_enabled: Optional[bool] = None
    daily_journal_reminder: Optional[bool] = None
    daily_mood_reminder: Optional[bool] = None
    reminder_time: Optional[time] = None
