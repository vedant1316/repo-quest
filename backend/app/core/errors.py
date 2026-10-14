"""
Standardized error models, exception hierarchy, and error handlers.
Enforces rules.md R-20 (Fail safely without exposing internals or tracebacks).
"""

from typing import Any, Optional
from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException


class RepoQuestError(Exception):
    """Base exception for all RepoQuest application errors."""

    def __init__(self, message: str, code: str = "INTERNAL_ERROR", details: Optional[Any] = None):
        super().__init__(message)
        self.message = message
        self.code = code
        self.details = details


class ResourceLimitExceededError(RepoQuestError):
    """Raised when repository or analysis exceeds resource budget."""

    def __init__(self, message: str, details: Optional[Any] = None):
        super().__init__(message=message, code="RESOURCE_LIMIT_EXCEEDED", details=details)


class RepositoryNotFoundError(RepoQuestError):
    """Raised when requested repository is not found or inaccessible."""

    def __init__(self, message: str = "Repository not found or is private", details: Optional[Any] = None):
        super().__init__(message=message, code="REPOSITORY_NOT_FOUND", details=details)


class AnalysisError(RepoQuestError):
    """Raised when static analysis encounters an unrecoverable processing error."""

    def __init__(self, message: str, details: Optional[Any] = None):
        super().__init__(message=message, code="ANALYSIS_ERROR", details=details)


class InvalidRepositoryURLError(RepoQuestError):
    """Raised when repository URL is malformed, uses an unsupported host, or fails security checks."""

    def __init__(self, message: str = "Invalid repository URL", details: Optional[Any] = None):
        super().__init__(message=message, code="INVALID_REPOSITORY_URL", details=details)


class RateLimitExceededError(RepoQuestError):
    """Raised when GitHub API rate limit is exceeded."""

    def __init__(self, message: str = "GitHub API rate limit exceeded. Please try again later.", details: Optional[Any] = None):
        super().__init__(message=message, code="RATE_LIMITED", details=details)


class NetworkTimeoutError(RepoQuestError):
    """Raised when network request to GitHub exceeds configured timeout."""

    def __init__(self, message: str = "Network request timed out while communicating with GitHub", details: Optional[Any] = None):
        super().__init__(message=message, code="NETWORK_TIMEOUT", details=details)


class GitHubAPIError(RepoQuestError):
    """Raised when GitHub API returns an unexpected error response."""

    def __init__(self, message: str = "GitHub API request failed", details: Optional[Any] = None):
        super().__init__(message=message, code="GITHUB_API_ERROR", details=details)


def register_error_handlers(app: FastAPI) -> None:
    """Register custom exception handlers for consistent API error responses."""

    @app.exception_handler(RepoQuestError)
    async def repoquest_exception_handler(_: Request, exc: RepoQuestError) -> JSONResponse:
        status_code = status.HTTP_400_BAD_REQUEST
        if isinstance(exc, RepositoryNotFoundError):
            status_code = status.HTTP_404_NOT_FOUND
        elif isinstance(exc, ResourceLimitExceededError):
            status_code = status.HTTP_413_REQUEST_ENTITY_TOO_LARGE
        elif isinstance(exc, RateLimitExceededError):
            status_code = status.HTTP_429_TOO_MANY_REQUESTS
        elif isinstance(exc, NetworkTimeoutError):
            status_code = status.HTTP_504_GATEWAY_TIMEOUT
        elif isinstance(exc, GitHubAPIError):
            status_code = status.HTTP_502_BAD_GATEWAY

        return JSONResponse(
            status_code=status_code,
            content={
                "error": {
                    "code": exc.code,
                    "message": exc.message,
                    "details": exc.details,
                }
            },
        )

    @app.exception_handler(StarletteHTTPException)
    async def http_exception_handler(_: Request, exc: StarletteHTTPException) -> JSONResponse:
        code_map = {
            404: "NOT_FOUND",
            400: "BAD_REQUEST",
            401: "UNAUTHORIZED",
            403: "FORBIDDEN",
            405: "METHOD_NOT_ALLOWED",
            429: "RATE_LIMITED",
            500: "INTERNAL_SERVER_ERROR",
        }
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "error": {
                    "code": code_map.get(exc.status_code, "HTTP_ERROR"),
                    "message": str(exc.detail) if exc.detail else "An HTTP error occurred",
                    "details": None,
                }
            },
        )

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(_: Request, exc: RequestValidationError) -> JSONResponse:
        errors = [
            {"field": ".".join(str(loc) for loc in err["loc"]), "message": err["msg"]}
            for err in exc.errors()
        ]
        return JSONResponse(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            content={
                "error": {
                    "code": "VALIDATION_ERROR",
                    "message": "Invalid request parameters",
                    "details": errors,
                }
            },
        )

    @app.exception_handler(Exception)
    async def unhandled_exception_handler(_: Request, __: Exception) -> JSONResponse:
        # Never expose internal tracebacks or exception text to client (R-20)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                "error": {
                    "code": "INTERNAL_SERVER_ERROR",
                    "message": "An unexpected server error occurred. Please try again.",
                    "details": None,
                }
            },
        )
