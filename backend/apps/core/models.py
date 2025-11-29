"""
Core Models for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- 完整的审计日志系统
- 通用的配置管理
- 成就和徽章系统
"""

import uuid
from django.db import models
from django.utils.translation import gettext_lazy as _
from apps.users.models import User


class AuditLog(models.Model):
    """
    Comprehensive audit logging for HIPAA/GDPR compliance.
    
    通用性设计：
    - 追踪所有数据访问和修改
    - 支持多种操作类型
    - 完整的上下文记录
    """
    
    class ActionType(models.TextChoices):
        CREATE = 'create', _('Create')
        READ = 'read', _('Read')
        UPDATE = 'update', _('Update')
        DELETE = 'delete', _('Delete')
        LOGIN = 'login', _('Login')
        LOGOUT = 'logout', _('Logout')
        LOGIN_FAILED = 'login_failed', _('Login Failed')
        PASSWORD_CHANGE = 'password_change', _('Password Change')
        PASSWORD_RESET = 'password_reset', _('Password Reset')
        EXPORT = 'export', _('Data Export')
        SHARE = 'share', _('Data Share')
        CONSENT = 'consent', _('Consent Change')
        MFA_ENABLE = 'mfa_enable', _('MFA Enable')
        MFA_DISABLE = 'mfa_disable', _('MFA Disable')
        CRISIS_EVENT = 'crisis_event', _('Crisis Event')
        ADMIN_ACTION = 'admin_action', _('Admin Action')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Actor
    user = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        related_name='audit_logs'
    )
    
    # Action
    action = models.CharField(
        max_length=20,
        choices=ActionType.choices,
        db_index=True
    )
    
    # Resource
    resource_type = models.CharField(
        max_length=50,
        db_index=True,
        help_text="Model name: 'User', 'AssessmentRecord', etc."
    )
    resource_id = models.UUIDField(
        blank=True,
        null=True,
        help_text="ID of the affected resource"
    )
    
    # Details
    details = models.JSONField(
        default=dict,
        help_text="Additional details about the action"
    )
    changes = models.JSONField(
        default=dict,
        blank=True,
        help_text="For updates: {'field': {'old': x, 'new': y}}"
    )
    
    # Request Context
    ip_address = models.GenericIPAddressField()
    user_agent = models.TextField()
    request_id = models.UUIDField(
        blank=True,
        null=True,
        help_text="Request correlation ID"
    )
    
    # Tenant
    tenant_id = models.UUIDField(
        blank=True,
        null=True,
        db_index=True
    )
    
    # Timestamp
    timestamp = models.DateTimeField(auto_now_add=True, db_index=True)
    
    class Meta:
        db_table = 'audit_logs'
        ordering = ['-timestamp']
        indexes = [
            models.Index(fields=['user', '-timestamp']),
            models.Index(fields=['action', '-timestamp']),
            models.Index(fields=['resource_type', 'resource_id']),
            models.Index(fields=['tenant_id', '-timestamp']),
        ]
    
    def __str__(self):
        return f"{self.user} - {self.action} - {self.resource_type}"


class SystemConfig(models.Model):
    """
    System-wide configuration settings.
    
    通用性设计：
    - 键值对存储
    - 类型安全
    - 租户级别覆盖
    """
    
    class ConfigType(models.TextChoices):
        STRING = 'string', _('String')
        INTEGER = 'integer', _('Integer')
        FLOAT = 'float', _('Float')
        BOOLEAN = 'boolean', _('Boolean')
        JSON = 'json', _('JSON')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Key
    key = models.CharField(max_length=100, unique=True, db_index=True)
    
    # Value
    value = models.TextField()
    config_type = models.CharField(
        max_length=10,
        choices=ConfigType.choices,
        default=ConfigType.STRING
    )
    
    # Metadata
    description = models.TextField(blank=True)
    is_sensitive = models.BooleanField(
        default=False,
        help_text="If True, value is encrypted"
    )
    is_editable = models.BooleanField(default=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'system_config'
        ordering = ['key']
    
    def __str__(self):
        return f"{self.key} = {self.value[:50]}"
    
    def get_typed_value(self):
        """Return value with proper type."""
        if self.config_type == self.ConfigType.INTEGER:
            return int(self.value)
        elif self.config_type == self.ConfigType.FLOAT:
            return float(self.value)
        elif self.config_type == self.ConfigType.BOOLEAN:
            return self.value.lower() in ('true', '1', 'yes')
        elif self.config_type == self.ConfigType.JSON:
            import json
            return json.loads(self.value)
        return self.value


class Achievement(models.Model):
    """
    Achievement/Badge definitions.
    
    通用性设计：
    - 可配置的成就条件
    - 多级成就支持
    - 租户级别定制
    """
    
    class AchievementCategory(models.TextChoices):
        STREAK = 'streak', _('Streak')
        MILESTONE = 'milestone', _('Milestone')
        COMPLETION = 'completion', _('Completion')
        ENGAGEMENT = 'engagement', _('Engagement')
        PROGRESS = 'progress', _('Progress')
        SOCIAL = 'social', _('Social')
        SPECIAL = 'special', _('Special')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Basic Info
    code = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=255)
    description = models.TextField()
    category = models.CharField(
        max_length=20,
        choices=AchievementCategory.choices,
        db_index=True
    )
    
    # Visual
    icon = models.CharField(max_length=50)
    color = models.CharField(max_length=7, default='#4A90A4')
    badge_image_url = models.URLField(blank=True)
    
    # Requirements
    requirements = models.JSONField(
        help_text="""
        Achievement requirements:
        {
            'type': 'streak',
            'target': 7,
            'metric': 'journal_entries'
        }
        """
    )
    
    # Levels (for tiered achievements)
    level = models.IntegerField(default=1)
    max_level = models.IntegerField(default=1)
    next_level_achievement = models.ForeignKey(
        'self',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='previous_level'
    )
    
    # Points
    points = models.IntegerField(default=10)
    
    # Status
    is_active = models.BooleanField(default=True)
    is_hidden = models.BooleanField(
        default=False,
        help_text="Hidden until earned"
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'achievements'
        ordering = ['category', 'level', 'name']
    
    def __str__(self):
        return f"{self.name} (Level {self.level})"


class UserAchievement(models.Model):
    """
    User's earned achievements.
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='achievements'
    )
    achievement = models.ForeignKey(
        Achievement,
        on_delete=models.CASCADE,
        related_name='user_achievements'
    )
    
    # Progress
    progress = models.IntegerField(default=0)
    is_completed = models.BooleanField(default=False)
    
    # Timestamps
    earned_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'user_achievements'
        unique_together = ['user', 'achievement']
        ordering = ['-earned_at']
        indexes = [
            models.Index(fields=['user', 'is_completed']),
        ]
    
    def __str__(self):
        status = "Earned" if self.is_completed else f"Progress: {self.progress}"
        return f"{self.user.email} - {self.achievement.name} - {status}"


class FeatureFlag(models.Model):
    """
    Feature flags for gradual rollout.
    
    通用性设计：
    - 支持百分比rollout
    - 用户/租户级别控制
    - A/B测试支持
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Flag Info
    key = models.CharField(max_length=100, unique=True, db_index=True)
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    
    # Status
    is_enabled = models.BooleanField(default=False)
    
    # Rollout
    rollout_percentage = models.IntegerField(
        default=0,
        help_text="Percentage of users to enable (0-100)"
    )
    
    # Targeting
    enabled_for_users = models.JSONField(
        default=list,
        blank=True,
        help_text="List of user IDs"
    )
    enabled_for_tenants = models.JSONField(
        default=list,
        blank=True,
        help_text="List of tenant IDs"
    )
    enabled_for_roles = models.JSONField(
        default=list,
        blank=True,
        help_text="List of roles"
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'feature_flags'
        ordering = ['key']
    
    def __str__(self):
        return f"{self.key} - {'Enabled' if self.is_enabled else 'Disabled'}"
    
    def is_enabled_for_user(self, user) -> bool:
        """Check if feature is enabled for specific user."""
        if not self.is_enabled:
            return False
        
        # Check specific user
        if str(user.id) in self.enabled_for_users:
            return True
        
        # Check tenant
        if str(user.tenant_id) in self.enabled_for_tenants:
            return True
        
        # Check role
        if user.role in self.enabled_for_roles:
            return True
        
        # Check rollout percentage
        if self.rollout_percentage > 0:
            import hashlib
            hash_value = int(hashlib.md5(str(user.id).encode()).hexdigest(), 16)
            return (hash_value % 100) < self.rollout_percentage
        
        return False


class DataExportRequest(models.Model):
    """
    GDPR data export requests.
    
    通用性设计：
    - 异步处理
    - 安全下载链接
    - 完整审计
    """
    
    class ExportStatus(models.TextChoices):
        PENDING = 'pending', _('Pending')
        PROCESSING = 'processing', _('Processing')
        COMPLETED = 'completed', _('Completed')
        FAILED = 'failed', _('Failed')
        EXPIRED = 'expired', _('Expired')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='data_export_requests'
    )
    
    # Status
    status = models.CharField(
        max_length=20,
        choices=ExportStatus.choices,
        default=ExportStatus.PENDING
    )
    
    # Export Details
    data_types = models.JSONField(
        default=list,
        help_text="Types of data to export: ['profile', 'assessments', 'journal', etc.]"
    )
    format = models.CharField(
        max_length=10,
        default='json',
        help_text="Export format: 'json', 'csv', 'pdf'"
    )
    
    # File
    file_path = models.CharField(max_length=500, blank=True)
    file_size = models.BigIntegerField(blank=True, null=True)
    download_url = models.URLField(blank=True)
    download_expires_at = models.DateTimeField(blank=True, null=True)
    
    # Processing
    started_at = models.DateTimeField(blank=True, null=True)
    completed_at = models.DateTimeField(blank=True, null=True)
    error_message = models.TextField(blank=True)
    
    # Audit
    ip_address = models.GenericIPAddressField()
    
    # Timestamps
    requested_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'data_export_requests'
        ordering = ['-requested_at']
        indexes = [
            models.Index(fields=['user', '-requested_at']),
            models.Index(fields=['status']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - Export - {self.status}"


class DataDeletionRequest(models.Model):
    """
    GDPR data deletion requests (Right to be Forgotten).
    """
    
    class DeletionStatus(models.TextChoices):
        PENDING = 'pending', _('Pending')
        CONFIRMED = 'confirmed', _('Confirmed')
        PROCESSING = 'processing', _('Processing')
        COMPLETED = 'completed', _('Completed')
        CANCELLED = 'cancelled', _('Cancelled')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='data_deletion_requests'
    )
    
    # Status
    status = models.CharField(
        max_length=20,
        choices=DeletionStatus.choices,
        default=DeletionStatus.PENDING
    )
    
    # Deletion Details
    deletion_type = models.CharField(
        max_length=20,
        choices=[
            ('full', 'Full Account Deletion'),
            ('anonymize', 'Anonymize Data'),
            ('partial', 'Partial Deletion'),
        ],
        default='full'
    )
    data_to_delete = models.JSONField(
        default=list,
        blank=True,
        help_text="For partial deletion: specific data types"
    )
    
    # Confirmation
    confirmation_token = models.CharField(max_length=100, blank=True)
    confirmed_at = models.DateTimeField(blank=True, null=True)
    
    # Processing
    scheduled_for = models.DateTimeField(
        blank=True,
        null=True,
        help_text="Scheduled deletion date (grace period)"
    )
    processed_at = models.DateTimeField(blank=True, null=True)
    
    # Reason
    reason = models.TextField(blank=True)
    
    # Audit
    ip_address = models.GenericIPAddressField()
    
    # Timestamps
    requested_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'data_deletion_requests'
        ordering = ['-requested_at']
    
    def __str__(self):
        return f"{self.user.email} - Deletion - {self.status}"
