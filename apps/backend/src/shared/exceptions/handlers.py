from fastapi import Request, status
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from fastapi.encoders import jsonable_encoder
from starlette.exceptions import HTTPException as StarletteHTTPException

from src.shared.responses.error import ErrorResponse, ErrorDetails
from src.shared.logging.logger import logger


class ApplicationException(Exception):
    """Base application exception for all domain and service errors."""

    def __init__(
        self,
        message: str = "An application error occurred.",
        code: str = "INTERNAL_SERVER_ERROR",
        status_code: int = status.HTTP_500_INTERNAL_SERVER_ERROR,
        details: any = None,
    ):
        self.message = message
        self.code = code
        self.status_code = status_code
        self.details = details
        super().__init__(message)


async def application_exception_handler(request: Request, exc: ApplicationException) -> JSONResponse:
    request_id = getattr(request.state, "request_id", None)
    logger.error(f"ApplicationException [{exc.code}] (Request ID: {request_id}): {exc.message}")

    error_response = ErrorResponse(
        success=False,
        error=ErrorDetails(
            code=exc.code,
            message=exc.message,
            details=exc.details,
            request_id=request_id,
        ),
    )
    return JSONResponse(status_code=exc.status_code, content=jsonable_encoder(error_response.model_dump()))


async def validation_exception_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    request_id = getattr(request.state, "request_id", None)
    logger.warning(f"Validation Error (Request ID: {request_id}): {exc.errors()}")

    error_response = ErrorResponse(
        success=False,
        error=ErrorDetails(
            code="VALIDATION_ERROR",
            message="Request body or parameters failed validation.",
            details=exc.errors(),
            request_id=request_id,
        ),
    )
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content=jsonable_encoder(error_response.model_dump()),
    )


async def http_exception_handler(request: Request, exc: StarletteHTTPException) -> JSONResponse:
    request_id = getattr(request.state, "request_id", None)
    logger.warning(f"HTTPException [{exc.status_code}] (Request ID: {request_id}): {exc.detail}")

    error_response = ErrorResponse(
        success=False,
        error=ErrorDetails(
            code="HTTP_ERROR",
            message=str(exc.detail),
            details=None,
            request_id=request_id,
        ),
    )
    return JSONResponse(status_code=exc.status_code, content=jsonable_encoder(error_response.model_dump()))


async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    request_id = getattr(request.state, "request_id", None)
    logger.critical(f"Unhandled Exception (Request ID: {request_id}): {str(exc)}", exc_info=True)

    error_response = ErrorResponse(
        success=False,
        error=ErrorDetails(
            code="INTERNAL_SERVER_ERROR",
            message="An unexpected server error occurred.",
            details=None,
            request_id=request_id,
        ),
    )
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content=jsonable_encoder(error_response.model_dump()),
    )
