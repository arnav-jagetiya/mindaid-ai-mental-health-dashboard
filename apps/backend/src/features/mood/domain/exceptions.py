from fastapi import status
from src.shared.exceptions.handlers import ApplicationException


class MoodEntryNotFoundException(ApplicationException):
    def __init__(self, message: str = "Mood entry not found."):
        super().__init__(
            message=message,
            code="MOOD_ENTRY_NOT_FOUND",
            status_code=status.HTTP_404_NOT_FOUND,
        )


class InvalidMoodDataException(ApplicationException):
    def __init__(self, message: str = "Invalid mood entry data."):
        super().__init__(
            message=message,
            code="INVALID_MOOD_DATA",
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        )
