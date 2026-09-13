from typing import Optional, Any
from pydantic import BaseModel, Field
from src.shared.responses.error import ErrorDetails


class ValidationErrorResponse(BaseModel):
    success: bool = Field(default=False, example=False)
    error: ErrorDetails = Field(
        ...,
        example={
            "code": "VALIDATION_ERROR",
            "message": "Request validation failed.",
            "details": [{"loc": ["body", "email"], "msg": "field required", "type": "value_error.missing"}],
            "request_id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
        },
    )
