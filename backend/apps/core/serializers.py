"""
Core Serializers for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- 统一的API响应格式
- 可复用的基类
- 自动时间戳处理
"""
from rest_framework import serializers


class BaseSerializer(serializers.ModelSerializer):
    """
    Base serializer with common fields and methods.
    """
    created_at = serializers.DateTimeField(read_only=True)
    updated_at = serializers.DateTimeField(read_only=True)
    
    class Meta:
        abstract = True


class TimestampMixin(serializers.Serializer):
    """Mixin for timestamp fields."""
    created_at = serializers.DateTimeField(read_only=True)
    updated_at = serializers.DateTimeField(read_only=True)


class ResponseSerializer(serializers.Serializer):
    """
    Standard API response format.
    
    {
        "success": true,
        "data": {...},
        "meta": {...}
    }
    """
    success = serializers.BooleanField(default=True)
    data = serializers.JSONField()
    meta = serializers.JSONField(required=False)


class PaginatedResponseSerializer(serializers.Serializer):
    """Paginated response format."""
    success = serializers.BooleanField(default=True)
    data = serializers.ListField()
    pagination = serializers.DictField()
    meta = serializers.JSONField(required=False)


class ErrorResponseSerializer(serializers.Serializer):
    """Error response format."""
    success = serializers.BooleanField(default=False)
    error = serializers.DictField()
    meta = serializers.JSONField(required=False)
