from fastapi import status
from src.shared.exceptions.handlers import ApplicationException


class JournalNotFoundException(ApplicationException):
    """Raised when a requested journal entry is not found or not owned by user."""

    def __init__(self, message: str = "Journal entry not found."):
        super().__init__(
            message=message,
            code="JOURNAL_NOT_FOUND",
            status_code=status.HTTP_404_NOT_FOUND,
        )


class InvalidJournalDataException(ApplicationException):
    """Raised when journal entry data violates domain constraints."""

    def __init__(self, message: str = "Invalid journal entry data."):
        super().__init__(
            message=message,
            code="INVALID_JOURNAL_DATA",
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        )
