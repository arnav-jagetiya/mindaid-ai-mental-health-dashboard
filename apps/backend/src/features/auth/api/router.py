from fastapi import APIRouter, Depends, status

from src.shared.responses.success import SuccessResponse
from src.features.auth.domain.models.user import User
from src.features.auth.domain.schemas.user import UserRead
from src.features.auth.domain.schemas.token import TokenResponse, AuthenticatedUser
from src.features.auth.domain.schemas.auth import RegisterRequest, LoginRequest, RefreshRequest
from src.features.auth.application.services.auth_service import AuthenticationService
from src.features.auth.dependencies import get_auth_service, get_current_active_user

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post(
    "/register",
    response_model=SuccessResponse[UserRead],
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user account",
)
async def register_user(
    request: RegisterRequest,
    auth_service: AuthenticationService = Depends(get_auth_service),
):
    """Execute complete user registration flow."""
    created_user = await auth_service.register_user(request)
    user_read = UserRead.model_validate(created_user)
    return SuccessResponse(
        success=True,
        message="User registered successfully",
        data=user_read,
    )


@router.post(
    "/login",
    response_model=SuccessResponse[AuthenticatedUser],
    status_code=status.HTTP_200_OK,
    summary="Authenticate user credentials and issue JWT token pair",
)
async def login_user(
    request: LoginRequest,
    auth_service: AuthenticationService = Depends(get_auth_service),
):
    """Execute complete user authentication / login flow."""
    authenticated_user = await auth_service.login_user(request)
    return SuccessResponse(
        success=True,
        message="Login successful",
        data=authenticated_user,
    )


@router.get(
    "/me",
    response_model=SuccessResponse[UserRead],
    status_code=status.HTTP_200_OK,
    summary="Retrieve current authenticated user profile",
)
async def get_me(
    current_user: User = Depends(get_current_active_user),
):
    """Retrieve profile details for current active authenticated user."""
    user_read = UserRead.model_validate(current_user)
    return SuccessResponse(
        success=True,
        message="User profile retrieved successfully",
        data=user_read,
    )


@router.post(
    "/refresh",
    response_model=SuccessResponse[TokenResponse],
    status_code=status.HTTP_200_OK,
    summary="Refresh JWT token pair using a valid refresh token",
)
async def refresh_tokens(
    request: RefreshRequest,
    auth_service: AuthenticationService = Depends(get_auth_service),
):
    """Validate refresh token and issue a new JWT token pair."""
    tokens = await auth_service.refresh_tokens(request.refresh_token)
    return SuccessResponse(
        success=True,
        message="Tokens refreshed successfully",
        data=tokens,
    )


@router.post(
    "/logout",
    response_model=SuccessResponse[dict],
    status_code=status.HTTP_200_OK,
    summary="Stateless logout instructing client to clear stored tokens",
)
async def logout_user():
    """Stateless logout endpoint instructing client application to purge stored JWTs."""
    return SuccessResponse(
        success=True,
        message="Logout successful. Please clear stored authentication tokens.",
        data={"logged_out": True},
    )
