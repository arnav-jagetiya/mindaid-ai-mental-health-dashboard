import uuid
from typing import Optional
from fastapi import APIRouter, Depends, Query, status

from src.shared.responses.success import SuccessResponse
from src.features.auth.domain.models.user import User
from src.features.auth.dependencies import get_current_active_user
from src.features.insights.domain.models.insight import InsightAnalysisType
from src.features.insights.domain.schemas.insight import (
    InsightAnalysisRead,
    InsightAnalysisPage,
    GenerateInsightRequest,
)
from src.features.insights.domain.constants import DEFAULT_PAGE_SIZE
from src.features.insights.application.services.insight_service import InsightService
from src.features.insights.dependencies import get_insight_service


router = APIRouter(prefix="/insights", tags=["AI Insights & Analytics"])


@router.get(
    "/latest",
    response_model=SuccessResponse[InsightAnalysisRead],
    status_code=status.HTTP_200_OK,
    summary="Get latest active AI insight analysis (Authenticated)",
    description="Retrieve the latest active non-expired completed AI mental health analysis. Auto-generates if cache misses.",
)
async def get_latest_user_insight(
    analysis_type: InsightAnalysisType = Query(
        InsightAnalysisType.WEEKLY_SUMMARY, description="Analysis classification type"
    ),
    current_user: User = Depends(get_current_active_user),
    service: InsightService = Depends(get_insight_service),
) -> SuccessResponse[InsightAnalysisRead]:
    insight = await service.get_latest_insight(current_user, analysis_type=analysis_type)
    return SuccessResponse(
        data=insight,
        message="Latest AI insight analysis retrieved successfully.",
    )


@router.get(
    "",
    response_model=SuccessResponse[InsightAnalysisPage],
    status_code=status.HTTP_200_OK,
    summary="Get paginated historic AI insights (Authenticated)",
    description="Retrieve paginated historic AI analyses generated for the authenticated user.",
)
async def get_user_insight_history(
    analysis_type: Optional[InsightAnalysisType] = Query(None, description="Filter by analysis classification type"),
    cursor: Optional[str] = Query(None, description="Base64 opaque pagination cursor"),
    limit: int = Query(DEFAULT_PAGE_SIZE, ge=1, le=50, description="Page limit (1-50)"),
    current_user: User = Depends(get_current_active_user),
    service: InsightService = Depends(get_insight_service),
) -> SuccessResponse[InsightAnalysisPage]:
    page = await service.get_insight_history(
        user=current_user,
        analysis_type=analysis_type,
        cursor=cursor,
        limit=limit,
    )
    return SuccessResponse(
        data=page,
        message="Historic AI insight analyses retrieved successfully.",
    )


@router.get(
    "/{id}",
    response_model=SuccessResponse[InsightAnalysisRead],
    status_code=status.HTTP_200_OK,
    summary="Get single AI insight analysis by ID (Authenticated)",
    description="Retrieve a single historic AI mental health analysis by its UUID.",
)
async def get_insight_by_id(
    id: uuid.UUID,
    current_user: User = Depends(get_current_active_user),
    service: InsightService = Depends(get_insight_service),
) -> SuccessResponse[InsightAnalysisRead]:
    insight = await service.get_insight_by_id(id, current_user)
    return SuccessResponse(
        data=insight,
        message="AI insight analysis retrieved successfully.",
    )


@router.post(
    "/generate",
    response_model=SuccessResponse[InsightAnalysisRead],
    status_code=status.HTTP_200_OK,
    summary="Trigger fresh AI insight analysis generation (Authenticated)",
    description="Trigger generation of a fresh AI mental health insight (rate-limited to 1 request per 15 minutes).",
)
async def generate_fresh_insight(
    body: GenerateInsightRequest,
    current_user: User = Depends(get_current_active_user),
    service: InsightService = Depends(get_insight_service),
) -> SuccessResponse[InsightAnalysisRead]:
    insight = await service.generate_insight(
        user=current_user,
        analysis_type=body.analysis_type,
        period_days=body.period_days,
    )
    return SuccessResponse(
        data=insight,
        message="Fresh AI insight analysis generated successfully.",
    )
