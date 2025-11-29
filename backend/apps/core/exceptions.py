"""
Custom exception handling for MindCare Pro.
"""
from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status
import logging

logger = logging.getLogger(__name__)


def custom_exception_handler(exc, context):
    """
    Custom exception handler for consistent API responses.
    """
    # Call REST framework's default exception handler first
    response = exception_handler(exc, context)
    
    if response is not None:
        # Customize the response format
        custom_response_data = {
            'success': False,
            'error': {
                'code': get_error_code(exc),
                'message': get_error_message(response),
                'details': response.data if isinstance(response.data, dict) else {'detail': response.data},
            },
            'meta': {
                'status_code': response.status_code,
            }
        }
        response.data = custom_response_data
    else:
        # Handle unexpected exceptions
        logger.exception(f"Unhandled exception: {exc}")
        response = Response(
            {
                'success': False,
                'error': {
                    'code': 'INTERNAL_ERROR',
                    'message': 'An unexpected error occurred',
                    'details': {},
                },
                'meta': {
                    'status_code': 500,
                }
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
    
    return response


def get_error_code(exc):
    """Get error code from exception."""
    error_codes = {
        'NotAuthenticated': 'AUTHENTICATION_REQUIRED',
        'AuthenticationFailed': 'AUTHENTICATION_FAILED',
        'PermissionDenied': 'PERMISSION_DENIED',
        'NotFound': 'NOT_FOUND',
        'ValidationError': 'VALIDATION_ERROR',
        'Throttled': 'RATE_LIMIT_EXCEEDED',
        'MethodNotAllowed': 'METHOD_NOT_ALLOWED',
    }
    return error_codes.get(exc.__class__.__name__, 'ERROR')


def get_error_message(response):
    """Get human-readable error message."""
    if isinstance(response.data, dict):
        if 'detail' in response.data:
            return str(response.data['detail'])
        if 'non_field_errors' in response.data:
            return str(response.data['non_field_errors'][0])
    return 'An error occurred'


class MindCareException(Exception):
    """Base exception for MindCare Pro."""
    
    def __init__(self, message, code=None, details=None):
        self.message = message
        self.code = code or 'ERROR'
        self.details = details or {}
        super().__init__(message)


class CrisisDetectedException(MindCareException):
    """Exception raised when crisis is detected."""
    
    def __init__(self, user_id, trigger_type, details=None):
        super().__init__(
            message="Crisis situation detected",
            code="CRISIS_DETECTED",
            details={
                'user_id': user_id,
                'trigger_type': trigger_type,
                **(details or {})
            }
        )


class DataEncryptionException(MindCareException):
    """Exception raised when encryption/decryption fails."""
    
    def __init__(self, operation, details=None):
        super().__init__(
            message=f"Data {operation} failed",
            code="ENCRYPTION_ERROR",
            details=details
        )
