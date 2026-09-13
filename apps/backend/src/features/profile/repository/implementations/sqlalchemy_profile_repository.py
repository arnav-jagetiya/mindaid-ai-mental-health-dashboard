import uuid
from datetime import datetime, timezone
from typing import Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from src.features.profile.domain.models.profile import UserProfile
from src.features.profile.repository.interfaces.profile_repository import IProfileRepository


class SQLAlchemyProfileRepository(IProfileRepository):
    """SQLAlchemy 2.x AsyncSession implementation of IProfileRepository."""

    def __init__(self, session: AsyncSession):
        self.session = session

    async def get_by_user_id(self, user_id: uuid.UUID) -> Optional[UserProfile]:
        """Fetch profile entity by user_id."""
        stmt = select(UserProfile).where(UserProfile.user_id == user_id)
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def create_profile(self, profile: UserProfile) -> UserProfile:
        """Create new profile entity."""
        self.session.add(profile)
        await self.session.commit()
        await self.session.refresh(profile)
        return profile

    async def update_profile(self, profile: UserProfile) -> UserProfile:
        """Update existing profile entity."""
        profile.updated_at = datetime.now(timezone.utc)
        await self.session.commit()
        await self.session.refresh(profile)
        return profile
