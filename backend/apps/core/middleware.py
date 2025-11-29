"""
Core middleware for MindCare Pro.

🎯 遵循第一性原则：通用性和泛化能力
- 审计日志中间件
- 多租户中间件
- 请求追踪
"""
import uuid
import logging
from django.conf import settings
from django.utils.deprecation import MiddlewareMixin

logger = logging.getLogger(__name__)


class AuditLogMiddleware(MiddlewareMixin):
    """
    Middleware to log all API requests for audit compliance.
    """
    
    EXCLUDED_PATHS = [
        '/health/',
        '/static/',
        '/media/',
        '/api/docs/',
        '/api/schema/',
    ]
    
    def process_request(self, request):
        """Add request ID and start time."""
        request.request_id = str(uuid.uuid4())
        
    def process_response(self, request, response):
        """Log the request/response."""
        if not settings.ENABLE_AUDIT_LOGGING:
            return response
        
        # Skip excluded paths
        path = request.path
        if any(path.startswith(excluded) for excluded in self.EXCLUDED_PATHS):
            return response
        
        # Skip if no user
        user = getattr(request, 'user', None)
        if not user or not user.is_authenticated:
            return response
        
        # Log to audit system
        try:
            from apps.core.models import AuditLog
            
            # Determine action type
            method = request.method
            action_map = {
                'GET': AuditLog.ActionType.READ,
                'POST': AuditLog.ActionType.CREATE,
                'PUT': AuditLog.ActionType.UPDATE,
                'PATCH': AuditLog.ActionType.UPDATE,
                'DELETE': AuditLog.ActionType.DELETE,
            }
            action = action_map.get(method, AuditLog.ActionType.READ)
            
            # Create audit log
            AuditLog.objects.create(
                user=user,
                action=action,
                resource_type=self._get_resource_type(path),
                ip_address=self._get_client_ip(request),
                user_agent=request.META.get('HTTP_USER_AGENT', ''),
                request_id=getattr(request, 'request_id', None),
                tenant_id=getattr(user, 'tenant_id', None),
                details={
                    'path': path,
                    'method': method,
                    'status_code': response.status_code,
                }
            )
        except Exception as e:
            logger.error(f"Failed to create audit log: {e}")
        
        return response
    
    def _get_client_ip(self, request):
        """Get client IP address."""
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            return x_forwarded_for.split(',')[0].strip()
        return request.META.get('REMOTE_ADDR', '0.0.0.0')
    
    def _get_resource_type(self, path):
        """Extract resource type from path."""
        parts = path.strip('/').split('/')
        if len(parts) >= 3 and parts[0] == 'api' and parts[1] == 'v1':
            return parts[2]
        return 'unknown'


class TenantMiddleware(MiddlewareMixin):
    """
    Middleware to handle multi-tenant context.
    """
    
    def process_request(self, request):
        """Set tenant context from request."""
        # Get tenant from subdomain or header
        host = request.get_host().split(':')[0]
        
        # Check for tenant header (for API clients)
        tenant_id = request.META.get('HTTP_X_TENANT_ID')
        
        if tenant_id:
            request.tenant_id = tenant_id
        else:
            # Try to get from subdomain
            parts = host.split('.')
            if len(parts) > 2:
                subdomain = parts[0]
                try:
                    from apps.tenants.models import Tenant
                    tenant = Tenant.objects.get(slug=subdomain, is_active=True)
                    request.tenant_id = str(tenant.id)
                except Exception:
                    request.tenant_id = None
            else:
                request.tenant_id = None


class RequestIDMiddleware(MiddlewareMixin):
    """
    Middleware to add request ID for tracing.
    """
    
    def process_request(self, request):
        """Add request ID."""
        request_id = request.META.get('HTTP_X_REQUEST_ID')
        if not request_id:
            request_id = str(uuid.uuid4())
        request.request_id = request_id
    
    def process_response(self, request, response):
        """Add request ID to response headers."""
        request_id = getattr(request, 'request_id', None)
        if request_id:
            response['X-Request-ID'] = request_id
        return response
