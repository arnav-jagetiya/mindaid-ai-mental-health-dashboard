import uuid
from datetime import date
from typing import Optional
from fastapi import APIRouter, Depends, Query, status

from src.shared.responses.success import SuccessResponse
from src.features.auth.domain.models.user import User
from src.features.auth.dependencies import get_current_active_user
from src.features.journal.domain.schemas.tag import TagRead
from src.features.journal.domain.schemas.journal import (
    JournalCreate,
    JournalUpdate,
    JournalRead,
    PaginatedJournalsResponse,
)
from src.features.journal.application.services.journal_service import JournalService
from src.features.journal.dependencies import get_journal_service

router = APIRouter(prefix="/journals", tags=["Journals"])


@router.post(
    "",
    response_model=SuccessResponse[JournalRead],
    status_code=status.HTTP_201_CREATED,
    summary="Create a new journal entry",
)
async def create_journal_entry(
    request: JournalCreate,
    current_user: User = Depends(get_current_active_user),
    journal_service: JournalService = Depends(get_journal_service),
):
    """Create a new journal entry for the current authenticated user."""
    entry = await journal_service.create_journal_entry(current_user.id, request)
    return SuccessResponse(
        success=True,
        message="Journal entry created successfully",
        data=JournalRead.model_validate(entry),
    )


@router.get(
    "",
    response_model=SuccessResponse[PaginatedJournalsResponse],
    status_code=status.HTTP_200_OK,
    summary="List paginated journal entries with multi-filtering",
)
async def list_journal_entries(
    search: Optional[str] = Query(None, description="Multilingual full-text search query across title & content"),
    mood_score: Optional[int] = Query(None, ge=1, le=5, description="Filter by self-reported mood score (1 to 5)"),
    start_date: Optional[date] = Query(None, description="Start entry_date filter (YYYY-MM-DD)"),
    end_date: Optional[date] = Query(None, description="End entry_date filter (YYYY-MM-DD)"),
    tags: Optional[list[str]] = Query(None, description="Filter by one or more tag names"),
    cursor: Optional[str] = Query(None, description="Cursor token for continuous feed pagination"),
    limit: int = Query(20, ge=1, le=50, description="Number of entries to return per page"),
    current_user: User = Depends(get_current_active_user),
    journal_service: JournalService = Depends(get_journal_service),
):
    """Fetch paginated journal entries for the current authenticated user."""
    items, next_cursor, has_more, total_count = await journal_service.get_user_journal_entries(
        user_id=current_user.id,
        search_query=search,
        mood_score=mood_score,
        start_date=start_date,
        end_date=end_date,
        tag_names=tags,
        cursor=cursor,
        limit=limit,
    )

    paginated_data = PaginatedJournalsResponse(
        items=[JournalRead.model_validate(item) for item in items],
        next_cursor=next_cursor,
        has_more=has_more,
        total_count=total_count,
    )

    return SuccessResponse(
        success=True,
        message="Journal entries retrieved successfully",
        data=paginated_data,
    )


@router.get(
    "/tags/all",
    response_model=SuccessResponse[list[TagRead]],
    status_code=status.HTTP_200_OK,
    summary="Get all unique tags used by current user",
)
async def get_user_tags(
    current_user: User = Depends(get_current_active_user),
    journal_service: JournalService = Depends(get_journal_service),
):
    """Fetch all unique active tags associated with the current user's journal entries."""
    user_tags = await journal_service.get_user_tags(current_user.id)
    return SuccessResponse(
        success=True,
        message="User tags retrieved successfully",
        data=[TagRead.model_validate(t) for t in user_tags],
    )


@router.get(
    "/{journal_id}",
    response_model=SuccessResponse[JournalRead],
    status_code=status.HTTP_200_OK,
    summary="Get a single journal entry by ID",
)
async def get_journal_entry(
    journal_id: uuid.UUID,
    current_user: User = Depends(get_current_active_user),
    journal_service: JournalService = Depends(get_journal_service),
):
    """Fetch a specific journal entry by ID owned by the current user."""
    entry = await journal_service.get_journal_entry(current_user.id, journal_id)
    return SuccessResponse(
        success=True,
        message="Journal entry retrieved successfully",
        data=JournalRead.model_validate(entry),
    )


@router.put(
    "/{journal_id}",
    response_model=SuccessResponse[JournalRead],
    status_code=status.HTTP_200_OK,
    summary="Update a journal entry by ID",
)
async def update_journal_entry(
    journal_id: uuid.UUID,
    request: JournalUpdate,
    current_user: User = Depends(get_current_active_user),
    journal_service: JournalService = Depends(get_journal_service),
):
    """Update an existing journal entry owned by the current user."""
    updated_entry = await journal_service.update_journal_entry(current_user.id, journal_id, request)
    return SuccessResponse(
        success=True,
        message="Journal entry updated successfully",
        data=JournalRead.model_validate(updated_entry),
    )


@router.delete(
    "/{journal_id}",
    response_model=SuccessResponse[dict],
    status_code=status.HTTP_200_OK,
    summary="Soft-delete a journal entry by ID",
)
async def delete_journal_entry(
    journal_id: uuid.UUID,
    current_user: User = Depends(get_current_active_user),
    journal_service: JournalService = Depends(get_journal_service),
):
    """Soft-delete a journal entry owned by the current user."""
    await journal_service.delete_journal_entry(current_user.id, journal_id)
    return SuccessResponse(
        success=True,
        message="Journal entry deleted successfully",
        data={"deleted": True},
    )
