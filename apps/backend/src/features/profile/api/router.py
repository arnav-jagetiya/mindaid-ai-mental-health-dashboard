from fastapi import APIRouter, Depends, status

from src.shared.responses.success import SuccessResponse
from src.features.auth.domain.models.user import User
from src.features.auth.dependencies import get_current_active_user
from src.features.profile.domain.schemas.profile import (
    UserProfileRead,
    UserProfileUpdate,
    PreferencesUpdate,
    NotificationsUpdate,
)
from src.features.profile.application.services.profile_service import ProfileService
from src.features.profile.dependencies import get_profile_service


router = APIRouter(prefix="/profile", tags=["User Profile & Preferences"])


@router.get(
    "",
    response_model=SuccessResponse[UserProfileRead],
    status_code=status.HTTP_200_OK,
    summary="Get current user profile (Authenticated)",
    description="Retrieve the authenticated user's profile, auto-creating a default profile on first access.",
)
async def get_current_user_profile(
    current_user: User = Depends(get_current_active_user),
    service: ProfileService = Depends(get_profile_service),
) -> SuccessResponse[UserProfileRead]:
    profile = await service.get_or_create_profile(current_user)
    return SuccessResponse(
        data=profile,
        message="User profile retrieved successfully.",
    )


@router.patch(
    "",
    response_model=SuccessResponse[UserProfileRead],
    status_code=status.HTTP_200_OK,
    summary="Update current user profile (Authenticated)",
    description="Partially update core profile attributes (first_name, last_name, bio, avatar_url, timezone, preferred_language).",
)
async def update_current_user_profile(
    data: UserProfileUpdate,
    current_user: User = Depends(get_current_active_user),
    service: ProfileService = Depends(get_profile_service),
) -> SuccessResponse[UserProfileRead]:
    profile = await service.update_profile(current_user.id, data)
    return SuccessResponse(
        data=profile,
        message="User profile updated successfully.",
    )


@router.patch(
    "/preferences",
    response_model=SuccessResponse[UserProfileRead],
    status_code=status.HTTP_200_OK,
    summary="Update UI & privacy preferences (Authenticated)",
    description="Partially update UI theme (LIGHT, DARK, SYSTEM), AI analysis consent, and analytics settings.",
)
async def update_user_preferences(
    data: PreferencesUpdate,
    current_user: User = Depends(get_current_active_user),
    service: ProfileService = Depends(get_profile_service),
) -> SuccessResponse[UserProfileRead]:
    profile = await service.update_preferences(current_user.id, data)
    return SuccessResponse(
        data=profile,
        message="User preferences updated successfully.",
    )


@router.patch(
    "/notifications",
    response_model=SuccessResponse[UserProfileRead],
    status_code=status.HTTP_200_OK,
    summary="Update notification settings (Authenticated)",
    description="Partially update notification toggles, reminder schedules, and reminder time.",
)
async def update_user_notifications(
    data: NotificationsUpdate,
    current_user: User = Depends(get_current_active_user),
    service: ProfileService = Depends(get_profile_service),
) -> SuccessResponse[UserProfileRead]:
    profile = await service.update_notifications(current_user.id, data)
    return SuccessResponse(
        data=profile,
        message="Notification settings updated successfully.",
    )
