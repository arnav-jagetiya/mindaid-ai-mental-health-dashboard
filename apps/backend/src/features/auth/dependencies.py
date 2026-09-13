import uuid
from typing import Optional
from fastapi import Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession

from src.shared.database.dependency import get_db
from src.features.auth.domain.models.user import User
from src.features.auth.domain.exceptions import (
    InvalidTokenException,
    UserNotFoundException,
    InactiveUserException,
)
from src.features.auth.repository.interfaces.auth_repository import IAuthRepository
from src.features.auth.repository.implementations.sqlalchemy_auth_repository import SQLAlchemyAuthRepository
from src.features.auth.application.services.auth_service import AuthenticationService

# Configure HTTP Bearer Security Scheme for Swagger / OpenAPI
bearer_scheme = HTTPBearer(bearerFormat="JWT", auto_error=False)


def get_auth_repository(session: AsyncSession = Depends(get_db)) -> IAuthRepository:
    """FastAPI dependency provider for IAuthRepository."""
    return SQLAlchemyAuthRepository(session)


def get_auth_service(repo: IAuthRepository = Depends(get_auth_repository)) -> AuthenticationService:
    """FastAPI dependency provider for AuthenticationService."""
    return AuthenticationService(repo)


async def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
    auth_service: AuthenticationService = Depends(get_auth_service),
) -> User:
    """FastAPI dependency resolving authenticated User from HTTP Bearer Access Token."""
    if not credentials or not credentials.credentials:
        raise InvalidTokenException("Missing authentication token.")

    token = credentials.credentials
    payload = auth_service.decode_token(token)

    if payload.type != "access" or not payload.sub:
        raise InvalidTokenException("Invalid token type for authentication.")

    try:
        user_id = uuid.UUID(payload.sub)
    except ValueError:
        raise InvalidTokenException("Malformed user identifier in token.")

    user = await auth_service.get_user_by_id(user_id)
    if not user:
        raise UserNotFoundException("User associated with token no longer exists.")

    return user


async def get_current_active_user(
    current_user: User = Depends(get_current_user),
) -> User:
    """FastAPI dependency validating that authenticated user is active."""
    if not current_user.is_active:
        raise InactiveUserException("User account is inactive.")
    return current_user
