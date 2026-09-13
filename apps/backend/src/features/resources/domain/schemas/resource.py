import uuid
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict

from src.features.resources.domain.models.resource import ResourceContentType, ResourceSource
from src.features.resources.domain.schemas.category import CategoryRead


class TagRead(BaseModel):
    id: uuid.UUID
    name: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ResourceRead(BaseModel):
    id: uuid.UUID
    category_id: uuid.UUID
    category: CategoryRead
    slug: str
    title: str
    description: str
    content_type: ResourceContentType
    source: ResourceSource
    url: Optional[str] = None
    language: str
    estimated_read_time_minutes: Optional[int] = None
    tags: list[TagRead] = []
    thumbnail_url: Optional[str] = None
    is_featured: bool
    display_order: int
    is_active: bool
    published_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ResourcePage(BaseModel):
    items: list[ResourceRead]
    next_cursor: Optional[str] = None
    has_more: bool = False
    total_count: int = 0
