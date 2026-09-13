from fastapi import status
from src.shared.exceptions.handlers import ApplicationException


class ProfileNotFoundException(ApplicationException):
    def __init__(self, message: str = "User profile not found."):
        super().__init__(
            message=message,
            code="PROFILE_NOT_FOUND",
            status_code=status.HTTP_404_NOT_FOUND,
        )


class InvalidProfileDataException(ApplicationException):
    def __init__(self, message: str = "Invalid profile data provided."):
        super().__init__(
            message=message,
            code="INVALID_PROFILE_DATA",
            status_code=status.HTTP_400_BAD_REQUEST,
        )
