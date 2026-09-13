from fastapi import status
from src.shared.exceptions.handlers import ApplicationException


class UserNotFoundException(ApplicationException):
    def __init__(self, message: str = "User not found."):
        super().__init__(
            message=message,
            code="USER_NOT_FOUND",
            status_code=status.HTTP_404_NOT_FOUND,
        )


class DuplicateEmailException(ApplicationException):
    def __init__(self, message: str = "A user with this email address already exists."):
        super().__init__(
            message=message,
            code="DUPLICATE_EMAIL",
            status_code=status.HTTP_409_CONFLICT,
        )


class InactiveUserException(ApplicationException):
    def __init__(self, message: str = "User account is inactive."):
        super().__init__(
            message=message,
            code="INACTIVE_USER",
            status_code=status.HTTP_403_FORBIDDEN,
        )


class InvalidCredentialsException(ApplicationException):
    def __init__(self, message: str = "Invalid email or password."):
        super().__init__(
            message=message,
            code="INVALID_CREDENTIALS",
            status_code=status.HTTP_401_UNAUTHORIZED,
        )


class InvalidTokenException(ApplicationException):
    def __init__(self, message: str = "Could not validate authentication credentials."):
        super().__init__(
            message=message,
            code="INVALID_TOKEN",
            status_code=status.HTTP_401_UNAUTHORIZED,
        )


class TokenExpiredException(ApplicationException):
    def __init__(self, message: str = "Authentication token has expired."):
        super().__init__(
            message=message,
            code="TOKEN_EXPIRED",
            status_code=status.HTTP_401_UNAUTHORIZED,
        )
