from typing import Generic, TypeVar, Optional, Any
from pydantic import BaseModel, Field

T = TypeVar("T")


class SuccessResponse(BaseModel, Generic[T]):
    success: bool = Field(default=True, example=True)
    message: str = Field(default="Operation completed successfully")
    data: Optional[T] = Field(default=None)
    meta: Optional[dict[str, Any]] = Field(default=None)
