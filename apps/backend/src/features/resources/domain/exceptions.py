from fastapi import status
from src.shared.exceptions.handlers import ApplicationException


class ResourceNotFoundException(ApplicationException):
    def __init__(self, message: str = "Resource not found."):
        super().__init__(
            message=message,
            code="RESOURCE_NOT_FOUND",
            status_code=status.HTTP_404_NOT_FOUND,
        )


class CategoryNotFoundException(ApplicationException):
    def __init__(self, message: str = "Resource category not found."):
        super().__init__(
            message=message,
            code="CATEGORY_NOT_FOUND",
            status_code=status.HTTP_404_NOT_FOUND,
        )
