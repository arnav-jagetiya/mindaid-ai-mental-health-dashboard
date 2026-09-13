from typing import AsyncGenerator
from sqlalchemy.ext.asyncio import AsyncSession
from src.shared.database.session import AsyncSessionLocal


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """Dependency provider yielding managed async SQLAlchemy sessions."""
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()
