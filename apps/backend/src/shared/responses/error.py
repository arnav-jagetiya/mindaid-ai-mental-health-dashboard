from typing import Optional, Any
from pydantic import BaseModel, Field


class ErrorDetails(BaseModel):
    code: str = Field(..., example="INTERNAL_SERVER_ERROR")
    message: str = Field(..., example="An unexpected error occurred.")
    details: Optional[Any] = Field(default=None)
    request_id: Optional[str] = Field(default=None)


class ErrorResponse(BaseModel):
    success: bool = Field(default=False, example=False)
    error: ErrorDetails
