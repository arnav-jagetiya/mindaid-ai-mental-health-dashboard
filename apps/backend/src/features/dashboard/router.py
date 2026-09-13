from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from src.shared.database.dependency import get_db
from src.shared.responses.success import SuccessResponse
from src.features.auth.domain.models.user import User
from src.features.auth.dependencies import get_current_active_user
from src.features.dashboard.schemas import DashboardSummary
from src.features.dashboard.service import get_dashboard_summary


router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get(
    "/summary",
    response_model=SuccessResponse[DashboardSummary],
    summary="Get dashboard summary for authenticated user",
    description="Returns aggregated mood, stress, energy, journal, and activity data for the dashboard overview.",
)
async def dashboard_summary(
    days: int = Query(30, ge=7, le=90, description="Number of days to include in summary (7-90)"),
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(get_db),
) -> SuccessResponse[DashboardSummary]:
    summary = await get_dashboard_summary(session, current_user.id, days)
    return SuccessResponse(
        data=summary,
        message="Dashboard summary retrieved successfully.",
    )
