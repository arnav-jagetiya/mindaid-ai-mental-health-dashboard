import uuid
from typing import Optional

from src.shared.logging.logger import logger
from src.features.resources.domain.models.category import ResourceCategory
from src.features.resources.domain.models.resource import (
    Resource,
    ResourceContentType,
    ResourceSource,
)
from src.features.resources.domain.schemas.category import CategoryRead
from src.features.resources.domain.schemas.resource import ResourceRead, ResourcePage
from src.features.resources.domain.constants import DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE
from src.features.resources.domain.exceptions import ResourceNotFoundException
from src.features.resources.repository.interfaces.resource_repository import IResourceRepository


class ResourceService:
    """Business logic and search orchestration for Mental Health Resources."""

    def __init__(self, repository: IResourceRepository):
        self.repository = repository

    async def get_resource_by_slug_or_id(self, identifier: str) -> Resource:
        """Fetch a single published resource by ID or SEO slug."""
        resource = await self.repository.get_by_slug_or_id(identifier)
        if not resource:
            raise ResourceNotFoundException("Resource not found or not published.")
        return resource

    async def get_published_resources(
        self,
        category_name: Optional[str] = None,
        language: Optional[str] = None,
        content_type: Optional[ResourceContentType] = None,
        source: Optional[ResourceSource] = None,
        is_featured: Optional[bool] = None,
        search_query: Optional[str] = None,
        tag_names: Optional[list[str]] = None,
        cursor: Optional[str] = None,
        limit: int = DEFAULT_PAGE_SIZE,
    ) -> ResourcePage:
        """Fetch paginated published resources matching multi-filter constraints."""
        safe_limit = max(1, min(limit, MAX_PAGE_SIZE))

        normalized_tags = None
        if tag_names:
            normalized_tags = [t.strip().lower() for t in tag_names if t.strip()]

        items, next_cursor, has_more, total_count = await self.repository.get_published_resources(
            category_name=category_name,
            language=language,
            content_type=content_type,
            source=source,
            is_featured=is_featured,
            search_query=search_query,
            tag_names=normalized_tags,
            cursor=cursor,
            limit=safe_limit,
        )

        read_items = [ResourceRead.model_validate(item) for item in items]

        return ResourcePage(
            items=read_items,
            next_cursor=next_cursor,
            has_more=has_more,
            total_count=total_count,
        )

    async def get_categories_with_counts(self) -> list[CategoryRead]:
        """Fetch active categories with resource counts."""
        results = await self.repository.get_categories_with_counts()
        categories = []
        for cat, count in results:
            cat_schema = CategoryRead.model_validate(cat)
            cat_schema.resource_count = count
            categories.append(cat_schema)
        return categories
