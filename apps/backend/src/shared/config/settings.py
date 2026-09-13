from typing import Optional
from functools import lru_cache
from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = Field(default="AI Mental Health Dashboard")
    app_version: str = Field(default="1.0.0")
    environment: str = Field(..., description="Application environment: development, staging, production, testing")

    # Required settings (Fail-fast validation)
    database_url: str = Field(..., description="Async PostgreSQL connection string")
    jwt_secret: str = Field(..., description="JWT signing secret key")
    jwt_algorithm: str = Field(default="HS256")
    jwt_expire_minutes: int = Field(default=15)
    jwt_access_expire_minutes: int = Field(default=15)
    jwt_refresh_expire_days: int = Field(default=7)

    # Optional JWT Claims Configuration
    jwt_issuer: Optional[str] = Field(default="ai-mental-health-dashboard")
    jwt_audience: Optional[str] = Field(default="ai-mental-health-dashboard-users")

    # Optional settings
    gemini_api_key: Optional[str] = Field(default=None)
    gemini_model: str = Field(default="gemini-3.6-flash")

    # CORS origins
    cors_origins: list[str] = Field(
        default=[
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:3000",
            "http://127.0.0.1:3000",
        ]
    )

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    @field_validator("environment")
    @classmethod
    def validate_environment(cls, v: str) -> str:
        valid_envs = ["development", "staging", "production", "testing"]
        if not v or v.lower() not in valid_envs:
            raise ValueError(f"ENVIRONMENT must be one of {valid_envs}")
        return v.lower()

    @field_validator("database_url")
    @classmethod
    def validate_database_url(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("DATABASE_URL must be provided and non-empty")
        v = v.strip()
        
        # Ensure the asyncpg driver is explicitly used, even if a standard postgres URL is provided
        if v.startswith("postgres://"):
            v = v.replace("postgres://", "postgresql+asyncpg://", 1)
        elif v.startswith("postgresql://"):
            v = v.replace("postgresql://", "postgresql+asyncpg://", 1)
        
        # Asyncpg does not support standard 'sslmode' or 'channel_binding' query parameters 
        # when routed through SQLAlchemy. We clean them up and use 'ssl=require' natively.
        if "sslmode=require" in v or "aws.neon.tech" in v:
            if "?" in v:
                v = v.split("?")[0]
            v = f"{v}?ssl=require"
            
        return v

    @field_validator("jwt_secret")
    @classmethod
    def validate_jwt_secret(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("JWT_SECRET must be provided and non-empty")
        return v.strip()


@lru_cache
def get_settings() -> Settings:
    return Settings()
