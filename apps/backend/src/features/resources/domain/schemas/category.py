import uuid
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict


class CategoryRead(BaseModel):
    id: uuid.UUID
    name: str
    display_name: str
    icon: Optional[str] = None
    display_order: int
    is_active: bool
    resource_count: Optional[int] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
