from datetime import datetime, timezone
from contextlib import asynccontextmanager
from fastapi import FastAPI, APIRouter
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException

from src.shared.config.settings import get_settings
from src.shared.middleware.request_id import RequestIDMiddleware
from src.shared.logging.logger import logger, LoggingMiddleware
from src.shared.database.session import check_database_connection
from src.shared.exceptions.handlers import (
    ApplicationException,
    application_exception_handler,
    validation_exception_handler,
    http_exception_handler,
    unhandled_exception_handler,
)
from src.shared.responses.success import SuccessResponse
from src.features.auth.api.router import router as auth_router
from src.features.journal.api.router import router as journal_router
from src.features.mood.api.router import router as mood_router
from src.features.resources.api.router import router as resources_router
from src.features.profile.api.router import router as profile_router
from src.features.insights.api.router import router as insights_router
from src.features.ai.api.router import router as ai_router
from src.features.dashboard.router import router as dashboard_router

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan logging startup and checking database connection."""
    logger.info(
        f"Starting {settings.app_name} v{settings.app_version} in [{settings.environment}] mode..."
    )
    # Check database connectivity during startup without crashing if unavailable
    await check_database_connection()
    yield
    logger.info(f"Shutting down {settings.app_name}...")


def create_app() -> FastAPI:
    """FastAPI Application Factory function."""
    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description="Production-inspired AI Mental Health First-Aid Dashboard API",
        openapi_url="/api/v1/openapi.json",
        docs_url="/docs",
        redoc_url="/redoc",
        lifespan=lifespan,
    )

    # Attach Middlewares (CORSMiddleware added last so it forms the outermost ASGI layer)
    app.add_middleware(RequestIDMiddleware)
    app.add_middleware(LoggingMiddleware)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Global Exception Handlers Registration
    app.add_exception_handler(ApplicationException, application_exception_handler)
    app.add_exception_handler(RequestValidationError, validation_exception_handler)
    app.add_exception_handler(StarletteHTTPException, http_exception_handler)
    app.add_exception_handler(Exception, unhandled_exception_handler)

    # API v1 Router Definition
    api_v1_router = APIRouter(prefix="/api/v1")

    # System Health Check Endpoint (GET /api/v1/health)
    @api_v1_router.get(
        "/health",
        response_model=SuccessResponse[dict],
        tags=["System"],
        summary="Service Health Check Endpoint",
    )
    async def health_check():
        db_connected = await check_database_connection()
        health_data = {
            "status": "healthy",
            "version": settings.app_version,
            "environment": settings.environment,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "database": "connected" if db_connected else "disconnected",
        }
        return SuccessResponse(
            success=True,
            message="Service is operational",
            data=health_data,
        )

    # Include Feature Routers
    api_v1_router.include_router(auth_router)
    api_v1_router.include_router(journal_router)
    api_v1_router.include_router(mood_router)
    api_v1_router.include_router(resources_router)
    api_v1_router.include_router(profile_router)
    api_v1_router.include_router(insights_router)
    api_v1_router.include_router(ai_router)
    api_v1_router.include_router(dashboard_router)

    # Attach API v1 Router
    app.include_router(api_v1_router)

    return app


app = create_app()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("src.main:app", host="127.0.0.1", port=8000, reload=True)
