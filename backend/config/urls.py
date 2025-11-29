"""
URL Configuration for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- RESTful API设计
- 版本化API（v1）
- 可扩展的URL结构
"""

from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularRedocView,
    SpectacularSwaggerView,
)

urlpatterns = [
    # Admin
    path('admin/', admin.site.urls),
    
    # API Documentation
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('api/redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),
    
    # Health Check
    path('health/', include('health_check.urls')),
    
    # API v1
    path('api/v1/auth/', include('apps.authentication.urls')),
    path('api/v1/users/', include('apps.users.urls')),
    path('api/v1/assessments/', include('apps.assessments.urls')),
    path('api/v1/symptoms/', include('apps.tracking.urls')),
    path('api/v1/interventions/', include('apps.interventions.urls')),
    path('api/v1/journal/', include('apps.journal.urls')),
    path('api/v1/progress/', include('apps.analytics.urls')),
    path('api/v1/crisis/', include('apps.crisis.urls')),
    path('api/v1/collaboration/', include('apps.collaboration.urls')),
    path('api/v1/notifications/', include('apps.notifications.urls')),
    path('api/v1/content/', include('apps.content.urls')),
]

# Serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)

# Custom admin site configuration
admin.site.site_header = 'MindCare Pro Administration'
admin.site.site_title = 'MindCare Pro Admin'
admin.site.index_title = 'Welcome to MindCare Pro Administration'
