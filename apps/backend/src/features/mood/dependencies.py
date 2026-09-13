from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from src.shared.database.dependency import get_db
from src.features.mood.repository.interfaces.mood_repository import IMoodRepository
from src.features.mood.repository.implementations.sqlalchemy_mood_repository import SQLAlchemyMoodRepository
from src.features.mood.application.services.mood_service import MoodService


def get_mood_repository(session: AsyncSession = Depends(get_db)) -> IMoodRepository:
    """Dependency provider for IMoodRepository implementation."""
    return SQLAlchemyMoodRepository(session)


def get_mood_service(repository: IMoodRepository = Depends(get_mood_repository)) -> MoodService:
    """Dependency provider for MoodService."""
    return MoodService(repository)
