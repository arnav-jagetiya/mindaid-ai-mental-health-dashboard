from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from src.shared.database.dependency import get_db
from src.shared.ai.interfaces.llm_provider import ILLMProvider
from src.shared.ai.factory import LLMProviderFactory
from src.features.profile.repository.interfaces.profile_repository import IProfileRepository
from src.features.profile.dependencies import get_profile_repository
from src.features.mood.repository.interfaces.mood_repository import IMoodRepository
from src.features.mood.dependencies import get_mood_repository
from src.features.journal.repository.interfaces.journal_repository import IJournalRepository
from src.features.journal.dependencies import get_journal_repository
from src.features.resources.repository.interfaces.resource_repository import IResourceRepository
from src.features.resources.dependencies import get_resource_repository
from src.features.insights.repository.interfaces.insight_repository import IInsightRepository
from src.features.insights.repository.implementations.sqlalchemy_insight_repository import SQLAlchemyInsightRepository
from src.features.insights.application.services.insight_service import InsightService


def get_insight_repository(session: AsyncSession = Depends(get_db)) -> IInsightRepository:
    """Dependency provider for IInsightRepository implementation."""
    return SQLAlchemyInsightRepository(session)


def get_llm_provider() -> ILLMProvider:
    """Dependency provider resolving active ILLMProvider via LLMProviderFactory."""
    return LLMProviderFactory.get_provider()


def get_insight_service(
    repository: IInsightRepository = Depends(get_insight_repository),
    llm_provider: ILLMProvider = Depends(get_llm_provider),
    profile_repository: IProfileRepository = Depends(get_profile_repository),
    mood_repository: IMoodRepository = Depends(get_mood_repository),
    journal_repository: IJournalRepository = Depends(get_journal_repository),
    resource_repository: IResourceRepository = Depends(get_resource_repository),
) -> InsightService:
    """Dependency provider for InsightService."""
    return InsightService(
        repository=repository,
        llm_provider=llm_provider,
        profile_repository=profile_repository,
        mood_repository=mood_repository,
        journal_repository=journal_repository,
        resource_repository=resource_repository,
    )
