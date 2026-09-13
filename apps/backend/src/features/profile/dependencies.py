from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from src.shared.database.dependency import get_db
from src.features.profile.repository.interfaces.profile_repository import IProfileRepository
from src.features.profile.repository.implementations.sqlalchemy_profile_repository import SQLAlchemyProfileRepository
from src.features.profile.application.services.profile_service import ProfileService


def get_profile_repository(session: AsyncSession = Depends(get_db)) -> IProfileRepository:
    """Dependency provider for IProfileRepository implementation."""
    return SQLAlchemyProfileRepository(session)


def get_profile_service(repository: IProfileRepository = Depends(get_profile_repository)) -> ProfileService:
    """Dependency provider for ProfileService."""
    return ProfileService(repository)
