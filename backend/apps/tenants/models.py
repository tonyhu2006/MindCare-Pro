"""
Tenant Models for Multi-Tenant Architecture

🎯 遵循第一性原则：通用性和泛化能力
- 白标支持：每个租户可自定义品牌
- 功能开关：灵活的功能启用/禁用
- 合规配置：按地区配置合规要求
"""

import uuid
from django.db import models
from django.utils.translation import gettext_lazy as _


class Tenant(models.Model):
    """
    Tenant model for white-label support.
    
    通用性设计：
    - 支持多机构部署
    - 可配置的功能开关
    - 灵活的品牌定制
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Basic Information
    name = models.CharField(max_length=255)
    slug = models.SlugField(unique=True, max_length=100)
    domain = models.CharField(max_length=255, unique=True)
    
    # Branding
    logo_url = models.URLField(blank=True)
    primary_color = models.CharField(max_length=7, default='#4A90A4')  # HEX
    secondary_color = models.CharField(max_length=7, default='#F4A261')
    favicon_url = models.URLField(blank=True)
    
    # Contact Information
    contact_email = models.EmailField()
    contact_phone = models.CharField(max_length=20, blank=True)
    support_url = models.URLField(blank=True)
    
    # Feature Flags (Extensible)
    enabled_modules = models.JSONField(
        default=list,
        help_text="List of enabled modules: ['assessments', 'interventions', 'community', etc.]"
    )
    feature_flags = models.JSONField(
        default=dict,
        help_text="Feature flags: {'enable_ai_insights': True, 'enable_wearables': False}"
    )
    
    # Compliance Configuration
    compliance_region = models.CharField(
        max_length=10,
        choices=[
            ('US', 'United States (HIPAA)'),
            ('EU', 'European Union (GDPR)'),
            ('UK', 'United Kingdom'),
            ('CA', 'Canada'),
            ('AU', 'Australia'),
            ('GLOBAL', 'Global'),
        ],
        default='US'
    )
    data_retention_days = models.IntegerField(
        default=2555,
        help_text="Data retention period in days (default: 7 years for HIPAA)"
    )
    
    # Integration Configuration
    integrations = models.JSONField(
        default=dict,
        help_text="Integration configs: {'ehr_system': 'epic', 'payment_gateway': 'stripe'}"
    )
    
    # Subscription & Limits
    subscription_plan = models.CharField(
        max_length=50,
        choices=[
            ('trial', 'Trial'),
            ('basic', 'Basic'),
            ('professional', 'Professional'),
            ('enterprise', 'Enterprise'),
        ],
        default='trial'
    )
    max_users = models.IntegerField(default=100)
    max_storage_gb = models.IntegerField(default=10)
    
    # Status
    is_active = models.BooleanField(default=True)
    trial_ends_at = models.DateTimeField(blank=True, null=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'tenants'
        ordering = ['name']
        indexes = [
            models.Index(fields=['slug']),
            models.Index(fields=['domain']),
        ]
    
    def __str__(self):
        return self.name
    
    def is_feature_enabled(self, feature: str) -> bool:
        """Check if a feature is enabled for this tenant."""
        return self.feature_flags.get(feature, False)
    
    def is_module_enabled(self, module: str) -> bool:
        """Check if a module is enabled for this tenant."""
        return module in self.enabled_modules


class TenantSettings(models.Model):
    """
    Additional configurable settings for tenants.
    """
    
    tenant = models.OneToOneField(
        Tenant,
        on_delete=models.CASCADE,
        related_name='settings',
        primary_key=True
    )
    
    # Notification Settings
    email_notifications_enabled = models.BooleanField(default=True)
    sms_notifications_enabled = models.BooleanField(default=False)
    push_notifications_enabled = models.BooleanField(default=True)
    
    # Crisis Intervention Settings
    crisis_hotline_numbers = models.JSONField(
        default=dict,
        help_text="Crisis hotlines by country: {'US': '988', 'UK': '116 123'}"
    )
    auto_crisis_detection = models.BooleanField(default=True)
    crisis_response_team_emails = models.JSONField(default=list)
    
    # Content Settings
    default_language = models.CharField(max_length=10, default='en')
    supported_languages = models.JSONField(default=list)
    custom_content_enabled = models.BooleanField(default=False)
    
    # Security Settings
    require_mfa = models.BooleanField(default=False)
    password_expiry_days = models.IntegerField(default=90)
    session_timeout_minutes = models.IntegerField(default=60)
    
    # Analytics Settings
    analytics_enabled = models.BooleanField(default=True)
    anonymize_analytics = models.BooleanField(default=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'tenant_settings'
    
    def __str__(self):
        return f"Settings for {self.tenant.name}"
