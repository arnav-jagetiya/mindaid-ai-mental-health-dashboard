import uuid
from typing import Optional

from src.shared.logging.logger import logger
from src.features.auth.domain.models.user import User
from src.features.profile.domain.models.profile import UserProfile, PreferredTheme
from src.features.profile.domain.schemas.profile import (
    UserProfileRead,
    UserProfileUpdate,
    PreferencesUpdate,
    NotificationsUpdate,
)
from src.features.profile.domain.exceptions import ProfileNotFoundException
from src.features.profile.repository.interfaces.profile_repository import IProfileRepository


class ProfileService:
    """Business logic and orchestration for User Profile & Preferences."""

    def __init__(self, repository: IProfileRepository):
        self.repository = repository

    async def get_or_create_profile(self, user: User) -> UserProfileRead:
        """Fetch user profile, auto-creating a default profile on first access."""
        profile = await self.repository.get_by_user_id(user.id)
        if not profile:
            # Extract first_name from user email prefix before '@'
            email_prefix = user.email.split("@")[0] if "@" in user.email else "User"
            first_name = email_prefix.capitalize() if email_prefix else "User"

            new_profile = UserProfile(
                user_id=user.id,
                first_name=first_name,
                last_name=None,
                timezone="UTC",
                preferred_language="en",
                onboarding_completed=False,
                notifications_enabled=True,
                daily_journal_reminder=True,
                daily_mood_reminder=True,
                ai_analysis_enabled=True,
                anonymous_analytics_enabled=True,
                preferred_theme=PreferredTheme.SYSTEM,
            )
            profile = await self.repository.create_profile(new_profile)
            logger.info(f"Auto-created default profile for user {user.id}")

        return UserProfileRead.model_validate(profile)

    async def update_profile(
        self, user_id: uuid.UUID, data: UserProfileUpdate
    ) -> UserProfileRead:
        """Update core profile attributes."""
        profile = await self.repository.get_by_user_id(user_id)
        if not profile:
            raise ProfileNotFoundException()

        update_dict = data.model_dump(exclude_unset=True)
        for key, value in update_dict.items():
            setattr(profile, key, value)

        updated = await self.repository.update_profile(profile)
        logger.info(f"Updated profile for user {user_id}")
        return UserProfileRead.model_validate(updated)

    async def update_preferences(
        self, user_id: uuid.UUID, data: PreferencesUpdate
    ) -> UserProfileRead:
        """Update UI and privacy preferences."""
        profile = await self.repository.get_by_user_id(user_id)
        if not profile:
            raise ProfileNotFoundException()

        update_dict = data.model_dump(exclude_unset=True)
        for key, value in update_dict.items():
            setattr(profile, key, value)

        updated = await self.repository.update_profile(profile)
        logger.info(f"Updated preferences for user {user_id}")
        return UserProfileRead.model_validate(updated)

    async def update_notifications(
        self, user_id: uuid.UUID, data: NotificationsUpdate
    ) -> UserProfileRead:
        """Update notification schedules and reminder toggles."""
        profile = await self.repository.get_by_user_id(user_id)
        if not profile:
            raise ProfileNotFoundException()

        update_dict = data.model_dump(exclude_unset=True)
        for key, value in update_dict.items():
            setattr(profile, key, value)

        updated = await self.repository.update_profile(profile)
        logger.info(f"Updated notification settings for user {user_id}")
        return UserProfileRead.model_validate(updated)
