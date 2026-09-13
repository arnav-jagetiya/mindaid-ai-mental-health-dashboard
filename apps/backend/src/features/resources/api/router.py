import uuid
from typing import Optional
from fastapi import APIRouter, Depends, Query, status

from src.shared.responses.success import SuccessResponse
from src.features.resources.domain.models.resource import (
    ResourceContentType,
    ResourceSource,
)
from src.features.resources.domain.schemas.category import CategoryRead
from src.features.resources.domain.schemas.resource import ResourceRead, ResourcePage
from src.features.resources.domain.constants import DEFAULT_PAGE_SIZE
from src.features.resources.application.services.resource_service import ResourceService
from src.features.resources.dependencies import get_resource_service


router = APIRouter(prefix="/resources", tags=["Mental Health Resources"])


@router.get(
    "",
    response_model=SuccessResponse[ResourcePage],
    status_code=status.HTTP_200_OK,
    summary="List published mental health resources (Public Access)",
    description="Retrieve paginated published resources with multi-filtering and Full-Text Search. Publicly accessible without mandatory login.",
)
async def list_published_resources(
    category: Optional[str] = Query(None, description="Filter by category name (e.g. 'anxiety', 'crisis_support')"),
    language: Optional[str] = Query(None, description="Filter by language code (e.g. 'en', 'hi')"),
    content_type: Optional[ResourceContentType] = Query(None, description="Filter by content type"),
    source: Optional[ResourceSource] = Query(None, description="Filter by content origin source"),
    is_featured: Optional[bool] = Query(None, description="Filter featured resources"),
    search: Optional[str] = Query(None, description="Multilingual full-text search across title and description"),
    tags: Optional[list[str]] = Query(None, description="Filter by tag names"),
    cursor: Optional[str] = Query(None, description="Base64 opaque pagination cursor"),
    limit: int = Query(DEFAULT_PAGE_SIZE, ge=1, le=50, description="Page limit (1-50)"),
    service: ResourceService = Depends(get_resource_service),
) -> SuccessResponse[ResourcePage]:
    page = await service.get_published_resources(
        category_name=category,
        language=language,
        content_type=content_type,
        source=source,
        is_featured=is_featured,
        search_query=search,
        tag_names=tags,
        cursor=cursor,
        limit=limit,
    )
    return SuccessResponse(
        data=page,
        message="Published resources retrieved successfully.",
    )


@router.get(
    "/categories",
    response_model=SuccessResponse[list[CategoryRead]],
    status_code=status.HTTP_200_OK,
    summary="List resource categories with published counts (Public Access)",
    description="Retrieve active resource categories along with count of published resources in each.",
)
async def list_resource_categories(
    service: ResourceService = Depends(get_resource_service),
) -> SuccessResponse[list[CategoryRead]]:
    categories = await service.get_categories_with_counts()
    return SuccessResponse(
        data=categories,
        message="Resource categories retrieved successfully.",
    )


@router.get(
    "/{slug_or_id}",
    response_model=SuccessResponse[ResourceRead],
    status_code=status.HTTP_200_OK,
    summary="Get single published resource by ID or SEO slug (Public Access)",
    description="Retrieve a single published resource by its UUID string or SEO slug. Publicly accessible.",
)
async def get_resource_by_slug_or_id(
    slug_or_id: str,
    service: ResourceService = Depends(get_resource_service),
) -> SuccessResponse[ResourceRead]:
    resource = await service.get_resource_by_slug_or_id(slug_or_id)
    return SuccessResponse(
        data=ResourceRead.model_validate(resource),
        message="Resource retrieved successfully.",
    )
