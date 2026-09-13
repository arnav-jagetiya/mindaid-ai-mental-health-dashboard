from fastapi import status
from src.shared.exceptions.handlers import ApplicationException


class InsightConsentDeniedException(ApplicationException):
    def __init__(self, message: str = "AI analysis consent is disabled in your user profile preferences."):
        super().__init__(
            message=message,
            code="INSIGHT_CONSENT_DENIED",
            status_code=status.HTTP_403_FORBIDDEN,
        )


class InsightGenerationRateLimitedException(ApplicationException):
    def __init__(self, message: str = "Fresh insight generation rate limited. Please try again later."):
        super().__init__(
            message=message,
            code="INSIGHT_RATE_LIMITED",
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
        )


class InsightNotFoundException(ApplicationException):
    def __init__(self, message: str = "Insight analysis not found."):
        super().__init__(
            message=message,
            code="INSIGHT_NOT_FOUND",
            status_code=status.HTTP_404_NOT_FOUND,
        )
