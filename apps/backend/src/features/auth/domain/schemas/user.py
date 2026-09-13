from typing import Optional
from uuid import UUID
from datetime import datetime
from pydantic import BaseModel, EmailStr, Field, field_validator

from src.features.auth.domain.constants import DEFAULT_TIMEZONE


class UserBase(BaseModel):
    """Base Pydantic schema for User attributes."""

    email: EmailStr = Field(..., example="user@example.com")
    full_name: str = Field(..., min_length=1, max_length=255, example="Jane Doe")
    timezone: str = Field(default=DEFAULT_TIMEZONE, example="Asia/Kolkata")
    profile_picture_url: Optional[str] = Field(default=None, example="https://example.com/avatar.jpg")

    @field_validator("email", mode="after")
    @classmethod
    def normalize_email(cls, v: EmailStr) -> str:
        """Normalize email address to lowercase and stripped string."""
        return str(v).strip().lower()


class UserCreate(UserBase):
    """Pydantic schema for User creation (password validation handled by auth request schemas)."""

    password: str = Field(..., example="SecretP@ssword123")


class UserRead(UserBase):
    """Pydantic schema for returning User details (passwords strictly excluded)."""

    id: UUID
    is_active: bool
    is_email_verified: bool
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class UserUpdate(BaseModel):
    """Pydantic schema for updating User profile attributes."""

    full_name: Optional[str] = Field(default=None, min_length=1, max_length=255)
    timezone: Optional[str] = Field(default=None)
    profile_picture_url: Optional[str] = Field(default=None)
