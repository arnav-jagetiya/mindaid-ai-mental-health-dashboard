from typing import Optional
from pydantic import BaseModel, Field
from src.features.auth.domain.schemas.user import UserRead


class TokenPayload(BaseModel):
    """Payload stored inside signed JWT tokens (immutable claims only)."""

    sub: str = Field(..., description="Subject identifier (User UUID)")
    type: str = Field(..., description="Token type: 'access' or 'refresh'")
    iat: Optional[int] = Field(default=None, description="Issued at epoch timestamp")
    nbf: Optional[int] = Field(default=None, description="Not before epoch timestamp")
    exp: Optional[int] = Field(default=None, description="Expiration epoch timestamp")
    jti: str = Field(..., description="Unique JWT ID (UUID4)")


class AccessTokenResponse(BaseModel):
    """Pydantic schema for access token response."""

    access_token: str
    token_type: str = Field(default="bearer")
    expires_in: int = Field(..., description="Access token expiration lifetime in seconds")


class RefreshTokenResponse(BaseModel):
    """Pydantic schema for refresh token response."""

    refresh_token: str
    token_type: str = Field(default="bearer")


class TokenResponse(BaseModel):
    """Pydantic schema for complete token pair response."""

    access_token: str
    refresh_token: str
    token_type: str = Field(default="bearer")
    expires_in: int = Field(..., description="Access token expiration lifetime in seconds")


class AuthenticatedUser(BaseModel):
    """Pydantic schema representing an authenticated user with active token pair."""

    user: UserRead
    tokens: TokenResponse
