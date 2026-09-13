from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from src.shared.database.dependency import get_db
from src.features.journal.repository.interfaces.journal_repository import IJournalRepository
from src.features.journal.repository.implementations.sqlalchemy_journal_repository import SQLAlchemyJournalRepository
from src.features.journal.application.services.journal_service import JournalService


def get_journal_repository(session: AsyncSession = Depends(get_db)) -> IJournalRepository:
    """FastAPI dependency provider for IJournalRepository."""
    return SQLAlchemyJournalRepository(session)


def get_journal_service(repo: IJournalRepository = Depends(get_journal_repository)) -> JournalService:
    """FastAPI dependency provider for JournalService."""
    return JournalService(repo)
