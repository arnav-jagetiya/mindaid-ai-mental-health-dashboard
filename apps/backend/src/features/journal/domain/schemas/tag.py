import uuid
from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class TagRead(BaseModel):
    """Schema for reading tag information."""

    id: uuid.UUID
    name: str = Field(..., description="Normalized lowercase tag name")
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
