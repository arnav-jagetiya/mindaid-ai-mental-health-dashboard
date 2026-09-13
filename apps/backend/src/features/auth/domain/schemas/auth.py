import re
from pydantic import BaseModel, EmailStr, Field, field_validator
from src.features.auth.domain.constants import (
    MIN_PASSWORD_LENGTH,
    MAX_PASSWORD_LENGTH,
    MAX_EMAIL_LENGTH,
)


class RegisterRequest(BaseModel):
    """Request schema for user registration."""

    email: EmailStr = Field(
        ...,
        max_length=MAX_EMAIL_LENGTH,
        example="user@example.com",
    )
    full_name: str = Field(
        ...,
        min_length=1,
        max_length=255,
        example="Jane Doe",
    )
    password: str = Field(
        ...,
        min_length=MIN_PASSWORD_LENGTH,
        max_length=MAX_PASSWORD_LENGTH,
        example="StrongP@ssword123",
    )

    @field_validator("email", mode="after")
    @classmethod
    def normalize_email(cls, v: EmailStr) -> str:
        """Trim whitespace and normalize email to lowercase."""
        return str(v).strip().lower()

    @field_validator("full_name", mode="before")
    @classmethod
    def trim_full_name(cls, v: str) -> str:
        """Trim whitespace from full_name."""
        if isinstance(v, str):
            return v.strip()
        return v

    @field_validator("password", mode="after")
    @classmethod
    def validate_password_complexity(cls, v: str) -> str:
        """Validate password complexity rules."""
        if len(v) < MIN_PASSWORD_LENGTH:
            raise ValueError(f"Password must be at least {MIN_PASSWORD_LENGTH} characters long.")
        if len(v) > MAX_PASSWORD_LENGTH:
            raise ValueError(f"Password must not exceed {MAX_PASSWORD_LENGTH} characters.")
        if not re.search(r"[A-Z]", v):
            raise ValueError("Password must contain at least one uppercase letter [A-Z].")
        if not re.search(r"[a-z]", v):
            raise ValueError("Password must contain at least one lowercase letter [a-z].")
        if not re.search(r"[0-9]", v):
            raise ValueError("Password must contain at least one digit [0-9].")
        if not re.search(r"[!@#$%^&*()_+\-=\[\]{};':\"\\|,.<>/?]", v):
            raise ValueError("Password must contain at least one special character.")
        return v


class LoginRequest(BaseModel):
    """Request schema for user authentication / login."""

    email: EmailStr = Field(
        ...,
        example="user@example.com",
    )
    password: str = Field(
        ...,
        min_length=1,
        example="StrongP@ssword123",
    )

    @field_validator("email", mode="after")
    @classmethod
    def normalize_email(cls, v: EmailStr) -> str:
        """Trim whitespace and normalize email to lowercase."""
        return str(v).strip().lower()


class RefreshRequest(BaseModel):
    """Request schema for JWT token refresh."""

    refresh_token: str = Field(
        ...,
        min_length=1,
        description="Valid signed JWT refresh token",
        example="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    )
