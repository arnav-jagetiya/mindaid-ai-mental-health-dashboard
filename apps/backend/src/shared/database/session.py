from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from src.shared.config.settings import get_settings
from src.shared.logging.logger import logger

settings = get_settings()

engine = create_async_engine(
    settings.database_url,
    echo=settings.environment == "development",
    future=True,
    pool_pre_ping=True,
    pool_size=10,
    max_overflow=20,
)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)


async def check_database_connection() -> bool:
    """Asynchronously verify database connectivity using SELECT 1 ping."""
    try:
        async with engine.connect() as conn:
            await conn.execute(text("SELECT 1"))
        logger.info("Database Connected: Connection to PostgreSQL verified.")
        return True
    except Exception as exc:
        logger.warning(f"Database Disconnected: PostgreSQL connectivity check failed: {str(exc)}")
        return False
