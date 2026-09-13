from typing import Optional
import uuid

from src.shared.config.settings import get_settings
from src.features.auth.domain.models.user import User
from src.features.auth.repository.interfaces.auth_repository import IAuthRepository
from src.features.auth.application.services.password_service import PasswordService
from src.features.auth.application.services.jwt_service import JWTService
from src.features.auth.domain.schemas.user import UserRead
from src.features.auth.domain.schemas.token import TokenPayload, TokenResponse, AuthenticatedUser
from src.features.auth.domain.schemas.auth import RegisterRequest, LoginRequest
from src.features.auth.domain.exceptions import (
    DuplicateEmailException,
    InvalidCredentialsException,
    InactiveUserException,
    InvalidTokenException,
    UserNotFoundException,
)

settings = get_settings()


class AuthenticationService:
    """Authentication Application Service coordinating repository, password, and JWT operations."""

    def __init__(
        self,
        repository: IAuthRepository,
        password_service: PasswordService = PasswordService(),
        jwt_service: JWTService = JWTService(),
    ):
        self.repository = repository
        self.password_service = password_service
        self.jwt_service = jwt_service

    # Password operations
    def hash_password(self, plain_password: str) -> str:
        return self.password_service.hash_password(plain_password)

    def verify_password(self, plain_password: str, hashed_password: str) -> bool:
        return self.password_service.verify_password(plain_password, hashed_password)

    # JWT Token operations
    def create_access_token(self, user_id: uuid.UUID) -> str:
        return self.jwt_service.create_access_token(user_id)

    def create_refresh_token(self, user_id: uuid.UUID) -> str:
        return self.jwt_service.create_refresh_token(user_id)

    def decode_token(self, token: str) -> TokenPayload:
        return self.jwt_service.decode_token(token)

    # Persistence operations
    async def get_user_by_email(self, email: str) -> Optional[User]:
        return await self.repository.get_by_email(email)

    async def get_user_by_id(self, user_id: uuid.UUID) -> Optional[User]:
        return await self.repository.get_by_id(user_id)

    async def create_user(self, user: User) -> User:
        return await self.repository.create(user)

    # Business Flow: User Registration
    async def register_user(self, request: RegisterRequest) -> User:
        """Execute complete user registration flow."""
        normalized_email = request.email.strip().lower()

        # Check for existing duplicate email
        existing_user = await self.get_user_by_email(normalized_email)
        if existing_user:
            raise DuplicateEmailException("A user with this email address already exists.")

        # Hash raw password
        password_hash = self.hash_password(request.password)

        # Instantiate User ORM entity
        user = User(
            email=normalized_email,
            full_name=request.full_name.strip(),
            password_hash=password_hash,
        )

        # Persist to database
        return await self.create_user(user)

    # Business Flow: User Authentication / Login
    async def login_user(self, request: LoginRequest) -> AuthenticatedUser:
        """Execute complete user login flow and issue JWT token pair."""
        normalized_email = request.email.strip().lower()

        # Find user by email
        user = await self.get_user_by_email(normalized_email)
        if not user:
            raise InvalidCredentialsException("Invalid email or password.")

        # Verify BCrypt password
        if not self.verify_password(request.password, user.password_hash):
            raise InvalidCredentialsException("Invalid email or password.")

        # Verify active account status
        if not user.is_active:
            raise InactiveUserException("User account is inactive.")

        # Generate JWT token pair
        access_token = self.create_access_token(user.id)
        refresh_token = self.create_refresh_token(user.id)
        expires_in = settings.jwt_access_expire_minutes * 60

        tokens = TokenResponse(
            access_token=access_token,
            refresh_token=refresh_token,
            token_type="bearer",
            expires_in=expires_in,
        )

        return AuthenticatedUser(
            user=UserRead.model_validate(user),
            tokens=tokens,
        )

    # Business Flow: Refresh JWT Token Pair
    async def refresh_tokens(self, refresh_token: str) -> TokenResponse:
        """Validate Refresh Token and issue a new JWT token pair."""
        payload = self.decode_token(refresh_token)

        if payload.type != "refresh" or not payload.sub:
            raise InvalidTokenException("Invalid token type for token refresh.")

        try:
            user_id = uuid.UUID(payload.sub)
        except ValueError:
            raise InvalidTokenException("Malformed user identifier in refresh token.")

        user = await self.get_user_by_id(user_id)
        if not user:
            raise UserNotFoundException("User associated with refresh token no longer exists.")

        if not user.is_active:
            raise InactiveUserException("User account is inactive.")

        # Rotate token pair
        new_access_token = self.create_access_token(user.id)
        new_refresh_token = self.create_refresh_token(user.id)
        expires_in = settings.jwt_access_expire_minutes * 60

        return TokenResponse(
            access_token=new_access_token,
            refresh_token=new_refresh_token,
            token_type="bearer",
            expires_in=expires_in,
        )
