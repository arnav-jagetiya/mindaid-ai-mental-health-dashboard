from abc import ABC, abstractmethod
import uuid
from typing import Optional, Tuple

from src.features.resources.domain.models.category import ResourceCategory
from src.features.resources.domain.models.resource import (
    Resource,
    ResourceTag,
    ResourceContentType,
    ResourceSource,
)


class IResourceRepository(ABC):
    """Interface for Resources persistence repository."""

    @abstractmethod
    async def get_by_slug_or_id(self, identifier: str) -> Optional[Resource]:
        """Fetch a single published resource by UUID string or SEO slug."""
        ...

    @abstractmethod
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
        limit: int = 20,
    ) -> Tuple[list[Resource], Optional[str], bool, int]:
        """Fetch paginated published resources matching multi-filter constraints."""
        ...

    @abstractmethod
    async def get_categories_with_counts(self) -> list[Tuple[ResourceCategory, int]]:
        """Fetch active categories along with count of published resources in each."""
        ...

    @abstractmethod
    async def get_or_create_tags(self, tag_names: list[str]) -> list[ResourceTag]:
        """Fetch or create ResourceTag entities for normalized lowercase tag names."""
        ...

    @abstractmethod
    async def upsert_category(self, category: ResourceCategory) -> ResourceCategory:
        """Create or update a ResourceCategory entity by name."""
        ...

    @abstractmethod
    async def upsert_resource(self, resource: Resource) -> Resource:
        """Create or update a Resource entity by slug."""
        ...
