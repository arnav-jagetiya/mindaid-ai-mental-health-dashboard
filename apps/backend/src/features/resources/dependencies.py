from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from src.shared.database.dependency import get_db
from src.features.resources.repository.interfaces.resource_repository import IResourceRepository
from src.features.resources.repository.implementations.sqlalchemy_resource_repository import SQLAlchemyResourceRepository
from src.features.resources.application.services.resource_service import ResourceService


def get_resource_repository(session: AsyncSession = Depends(get_db)) -> IResourceRepository:
    """Dependency provider for IResourceRepository implementation."""
    return SQLAlchemyResourceRepository(session)


def get_resource_service(repository: IResourceRepository = Depends(get_resource_repository)) -> ResourceService:
    """Dependency provider for ResourceService."""
    return ResourceService(repository)
