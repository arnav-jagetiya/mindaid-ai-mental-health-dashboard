from abc import ABC, abstractmethod
import uuid
from typing import Optional

from src.features.profile.domain.models.profile import UserProfile


class IProfileRepository(ABC):
    """Interface for UserProfile persistence repository."""

    @abstractmethod
    async def get_by_user_id(self, user_id: uuid.UUID) -> Optional[UserProfile]:
        """Fetch profile entity by user_id."""
        ...

    @abstractmethod
    async def create_profile(self, profile: UserProfile) -> UserProfile:
        """Create new profile entity."""
        ...

    @abstractmethod
    async def update_profile(self, profile: UserProfile) -> UserProfile:
        """Update existing profile entity."""
        ...
