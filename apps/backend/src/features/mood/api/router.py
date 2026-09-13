import uuid
from datetime import date
from typing import Optional
from fastapi import APIRouter, Depends, Query, status

from src.shared.responses.success import SuccessResponse
from src.features.auth.domain.models.user import User
from src.features.auth.dependencies import get_current_active_user
from src.features.mood.domain.schemas.mood import (
    MoodEntryCreate,
    MoodEntryUpdate,
    MoodEntryRead,
    MoodEntryPage,
)
from src.features.mood.domain.constants import DEFAULT_PAGE_SIZE
from src.features.mood.application.services.mood_service import MoodService
from src.features.mood.dependencies import get_mood_service


router = APIRouter(prefix="/moods", tags=["Mood Tracking"])


@router.post(
    "",
    response_model=SuccessResponse[MoodEntryRead],
    status_code=status.HTTP_200_OK,
    summary="Create or update a daily mood check-in (Idempotent UPSERT)",
    description="UPSERT daily mood check-in for the current user. If an entry already exists for the given date, it will be updated.",
)
async def upsert_mood_entry(
    request: MoodEntryCreate,
    current_user: User = Depends(get_current_active_user),
    service: MoodService = Depends(get_mood_service),
) -> SuccessResponse[MoodEntryRead]:
    entry = await service.upsert_mood_entry(current_user.id, request)
    return SuccessResponse(
        data=MoodEntryRead.model_validate(entry),
        message="Mood entry check-in saved successfully.",
    )


@router.get(
    "",
    response_model=SuccessResponse[MoodEntryPage],
    status_code=status.HTTP_200_OK,
    summary="List paginated user mood entries",
    description="Retrieve paginated mood entries with date-range filters & cursor pagination.",
)
async def list_mood_entries(
    start_date: Optional[date] = Query(None, description="Filter entries on or after this date"),
    end_date: Optional[date] = Query(None, description="Filter entries on or before this date"),
    mood_score: Optional[int] = Query(None, ge=1, le=5, description="Filter by specific mood score (1-5)"),
    cursor: Optional[str] = Query(None, description="Base64 opaque pagination cursor"),
    limit: int = Query(DEFAULT_PAGE_SIZE, ge=1, le=50, description="Page limit (1-50)"),
    current_user: User = Depends(get_current_active_user),
    service: MoodService = Depends(get_mood_service),
) -> SuccessResponse[MoodEntryPage]:
    page = await service.get_user_mood_entries(
        user_id=current_user.id,
        start_date=start_date,
        end_date=end_date,
        mood_score=mood_score,
        cursor=cursor,
        limit=limit,
    )
    return SuccessResponse(
        data=page,
        message="Mood entries retrieved successfully.",
    )


@router.get(
    "/{mood_id}",
    response_model=SuccessResponse[MoodEntryRead],
    status_code=status.HTTP_200_OK,
    summary="Get single mood entry by ID",
    description="Retrieve a single active mood entry by ID owned by the authenticated user.",
)
async def get_mood_entry(
    mood_id: uuid.UUID,
    current_user: User = Depends(get_current_active_user),
    service: MoodService = Depends(get_mood_service),
) -> SuccessResponse[MoodEntryRead]:
    entry = await service.get_mood_entry(current_user.id, mood_id)
    return SuccessResponse(
        data=MoodEntryRead.model_validate(entry),
        message="Mood entry retrieved successfully.",
    )


@router.put(
    "/{mood_id}",
    response_model=SuccessResponse[MoodEntryRead],
    status_code=status.HTTP_200_OK,
    summary="Update a mood entry",
    description="Update fields of an existing mood entry owned by the authenticated user.",
)
async def update_mood_entry(
    mood_id: uuid.UUID,
    request: MoodEntryUpdate,
    current_user: User = Depends(get_current_active_user),
    service: MoodService = Depends(get_mood_service),
) -> SuccessResponse[MoodEntryRead]:
    updated_entry = await service.update_mood_entry(current_user.id, mood_id, request)
    return SuccessResponse(
        data=MoodEntryRead.model_validate(updated_entry),
        message="Mood entry updated successfully.",
    )


@router.delete(
    "/{mood_id}",
    response_model=SuccessResponse[dict],
    status_code=status.HTTP_200_OK,
    summary="Soft-delete a mood entry",
    description="Soft-delete a mood entry owned by the authenticated user.",
)
async def delete_mood_entry(
    mood_id: uuid.UUID,
    current_user: User = Depends(get_current_active_user),
    service: MoodService = Depends(get_mood_service),
) -> SuccessResponse[dict]:
    deleted = await service.delete_mood_entry(current_user.id, mood_id)
    return SuccessResponse(
        data={"id": str(mood_id), "deleted": deleted},
        message="Mood entry deleted successfully.",
    )
