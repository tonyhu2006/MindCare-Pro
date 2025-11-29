"""
Crisis Intervention Models for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- 自动风险检测
- 多层级响应机制
- 完整的危机事件追踪
- 安全计划管理
"""

import uuid
from django.db import models
from django.utils.translation import gettext_lazy as _
# Note: Using standard fields for development. In production, consider encryption.
# from encrypted_model_fields.fields import models.TextField, EncryptedJSONField
from apps.users.models import User


class CrisisEvent(models.Model):
    """
    Crisis event record for tracking and response.
    
    通用性设计：
    - 多种触发源
    - 分级响应
    - 完整审计追踪
    """
    
    class TriggerSource(models.TextChoices):
        PHQ9_QUESTION9 = 'phq9_q9', _('PHQ-9 Question 9')
        GAD7_HIGH = 'gad7_high', _('GAD-7 High Score')
        KEYWORD_DETECTION = 'keyword', _('Keyword Detection')
        USER_INITIATED = 'user', _('User Initiated')
        THERAPIST_FLAGGED = 'therapist', _('Therapist Flagged')
        SYSTEM_ALERT = 'system', _('System Alert')
    
    class SeverityLevel(models.TextChoices):
        LOW = 'low', _('Low')
        MODERATE = 'moderate', _('Moderate')
        HIGH = 'high', _('High')
        IMMINENT = 'imminent', _('Imminent')
    
    class ResponseStatus(models.TextChoices):
        DETECTED = 'detected', _('Detected')
        NOTIFIED = 'notified', _('Notifications Sent')
        ACKNOWLEDGED = 'acknowledged', _('Acknowledged')
        IN_PROGRESS = 'in_progress', _('Response In Progress')
        RESOLVED = 'resolved', _('Resolved')
        ESCALATED = 'escalated', _('Escalated')
        FALSE_ALARM = 'false_alarm', _('False Alarm')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # User
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='crisis_events'
    )
    
    # Trigger
    trigger_source = models.CharField(
        max_length=20,
        choices=TriggerSource.choices,
        db_index=True
    )
    trigger_data = models.JSONField(
        default=dict,
        help_text="Data that triggered the crisis: assessment ID, keywords, etc."
    )
    
    # Severity
    severity = models.CharField(
        max_length=20,
        choices=SeverityLevel.choices,
        db_index=True
    )
    
    # Status
    status = models.CharField(
        max_length=20,
        choices=ResponseStatus.choices,
        default=ResponseStatus.DETECTED,
        db_index=True
    )
    
    # Response Actions
    auto_response_sent = models.BooleanField(default=False)
    emergency_contacts_notified = models.BooleanField(default=False)
    therapist_notified = models.BooleanField(default=False)
    crisis_resources_shown = models.BooleanField(default=False)
    
    # Response Details
    response_actions = models.JSONField(
        default=list,
        help_text="List of actions taken with timestamps"
    )
    
    # Resolution
    resolved_at = models.DateTimeField(blank=True, null=True)
    resolved_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='resolved_crises'
    )
    resolution_notes = models.TextField(blank=True)
    
    # Follow-up
    follow_up_required = models.BooleanField(default=True)
    follow_up_date = models.DateField(blank=True, null=True)
    follow_up_completed = models.BooleanField(default=False)
    
    # Timestamps
    detected_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'crisis_events'
        ordering = ['-detected_at']
        indexes = [
            models.Index(fields=['user', '-detected_at']),
            models.Index(fields=['user', 'status']),
            models.Index(fields=['severity', 'status']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.severity} - {self.status}"


class SafetyPlan(models.Model):
    """
    User's safety plan for crisis situations.
    
    通用性设计：
    - 结构化的安全计划
    - 多步骤应对策略
    - 紧急联系人管理
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='safety_plan'
    )
    
    # Step 1: Warning Signs
    warning_signs = models.JSONField(
        default=list,
        help_text="Signs that a crisis may be developing"
    )
    
    # Step 2: Internal Coping Strategies
    internal_coping_strategies = models.JSONField(
        default=list,
        help_text="Things I can do to take my mind off problems"
    )
    
    # Step 3: Social Contacts for Distraction
    social_distractions = models.JSONField(
        default=list,
        help_text="People and places that provide distraction"
    )
    
    # Step 4: People to Ask for Help
    support_people = models.JSONField(
        default=list,
        help_text="People I can ask for help: [{name, phone, relationship}]"
    )
    
    # Step 5: Professionals to Contact
    professional_contacts = models.JSONField(
        default=list,
        help_text="Professionals: [{name, phone, type}]"
    )
    
    # Step 6: Emergency Contacts
    emergency_contacts = models.JSONField(
        default=list,
        help_text="Emergency contacts: [{name, phone, relationship}]"
    )
    
    # Step 7: Making Environment Safe
    environment_safety = models.JSONField(
        default=list,
        help_text="Steps to make environment safe"
    )
    
    # Reasons for Living
    reasons_for_living = models.JSONField(
        default=list,
        help_text="Things worth living for"
    )
    
    # Crisis Hotlines
    crisis_hotlines = models.JSONField(
        default=list,
        help_text="Crisis hotline numbers"
    )
    
    # Status
    is_complete = models.BooleanField(default=False)
    last_reviewed = models.DateTimeField(blank=True, null=True)
    
    # Professional Review
    reviewed_by_professional = models.BooleanField(default=False)
    professional_reviewer = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='reviewed_safety_plans'
    )
    professional_review_date = models.DateTimeField(blank=True, null=True)
    professional_notes = models.TextField(blank=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'safety_plans'
    
    def __str__(self):
        return f"Safety Plan for {self.user.email}"


class EmergencyContact(models.Model):
    """
    Emergency contacts for crisis situations.
    
    通用性设计：
    - 优先级排序
    - 通知偏好
    - 自动通知支持
    """
    
    class ContactType(models.TextChoices):
        FAMILY = 'family', _('Family Member')
        FRIEND = 'friend', _('Friend')
        THERAPIST = 'therapist', _('Therapist')
        DOCTOR = 'doctor', _('Doctor')
        CRISIS_LINE = 'crisis_line', _('Crisis Line')
        OTHER = 'other', _('Other')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='emergency_contacts'
    )
    
    # Contact Info (Encrypted)
    name = models.TextField()
    phone = models.TextField()
    email = models.TextField(blank=True)
    relationship = models.CharField(max_length=100)
    contact_type = models.CharField(
        max_length=20,
        choices=ContactType.choices
    )
    
    # Priority
    priority = models.IntegerField(
        default=1,
        help_text="Contact priority (1 = highest)"
    )
    
    # Notification Preferences
    notify_on_crisis = models.BooleanField(default=True)
    notify_by_sms = models.BooleanField(default=True)
    notify_by_email = models.BooleanField(default=True)
    notify_by_call = models.BooleanField(default=False)
    
    # Status
    is_active = models.BooleanField(default=True)
    is_verified = models.BooleanField(default=False)
    verified_at = models.DateTimeField(blank=True, null=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'emergency_contacts'
        ordering = ['priority']
        indexes = [
            models.Index(fields=['user', 'is_active', 'priority']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - Emergency Contact #{self.priority}"


class CrisisResource(models.Model):
    """
    Crisis resources and hotlines.
    
    通用性设计：
    - 按地区分类
    - 多语言支持
    - 租户级别定制
    """
    
    class ResourceType(models.TextChoices):
        HOTLINE = 'hotline', _('Crisis Hotline')
        TEXT_LINE = 'text_line', _('Text Line')
        CHAT = 'chat', _('Online Chat')
        WEBSITE = 'website', _('Website')
        APP = 'app', _('Mobile App')
        LOCAL_SERVICE = 'local_service', _('Local Service')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Basic Info
    name = models.CharField(max_length=255)
    description = models.TextField()
    resource_type = models.CharField(
        max_length=20,
        choices=ResourceType.choices
    )
    
    # Contact
    phone = models.CharField(max_length=50, blank=True)
    text_number = models.CharField(max_length=50, blank=True)
    website_url = models.URLField(blank=True)
    chat_url = models.URLField(blank=True)
    
    # Availability
    availability = models.CharField(
        max_length=100,
        default='24/7',
        help_text="e.g., '24/7', 'Mon-Fri 9am-5pm'"
    )
    
    # Targeting
    country = models.CharField(max_length=2, db_index=True)
    region = models.CharField(max_length=100, blank=True)
    languages = models.JSONField(
        default=list,
        help_text="Supported languages"
    )
    
    # Specialization
    specializations = models.JSONField(
        default=list,
        help_text="Specializations: ['suicide', 'domestic_violence', 'substance_abuse']"
    )
    age_groups = models.JSONField(
        default=list,
        help_text="Target age groups: ['youth', 'adult', 'senior']"
    )
    
    # Status
    is_active = models.BooleanField(default=True)
    is_verified = models.BooleanField(default=False)
    
    # Priority
    display_priority = models.IntegerField(default=100)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'crisis_resources'
        ordering = ['country', 'display_priority']
        indexes = [
            models.Index(fields=['country', 'is_active']),
        ]
    
    def __str__(self):
        return f"{self.name} ({self.country})"


class CrisisNotification(models.Model):
    """
    Record of crisis notifications sent.
    
    通用性设计：
    - 完整的通知追踪
    - 多渠道支持
    - 审计合规
    """
    
    class NotificationChannel(models.TextChoices):
        SMS = 'sms', _('SMS')
        EMAIL = 'email', _('Email')
        PUSH = 'push', _('Push Notification')
        CALL = 'call', _('Phone Call')
        IN_APP = 'in_app', _('In-App')
    
    class NotificationStatus(models.TextChoices):
        PENDING = 'pending', _('Pending')
        SENT = 'sent', _('Sent')
        DELIVERED = 'delivered', _('Delivered')
        FAILED = 'failed', _('Failed')
        ACKNOWLEDGED = 'acknowledged', _('Acknowledged')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Crisis Event
    crisis_event = models.ForeignKey(
        CrisisEvent,
        on_delete=models.CASCADE,
        related_name='notifications'
    )
    
    # Recipient
    recipient_type = models.CharField(
        max_length=20,
        help_text="'user', 'emergency_contact', 'therapist', 'admin'"
    )
    recipient_user = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='received_crisis_notifications'
    )
    recipient_contact = models.ForeignKey(
        EmergencyContact,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    
    # Notification Details
    channel = models.CharField(
        max_length=20,
        choices=NotificationChannel.choices
    )
    status = models.CharField(
        max_length=20,
        choices=NotificationStatus.choices,
        default=NotificationStatus.PENDING
    )
    
    # Content
    message_template = models.CharField(max_length=100)
    message_content = models.TextField()
    
    # Delivery
    sent_at = models.DateTimeField(blank=True, null=True)
    delivered_at = models.DateTimeField(blank=True, null=True)
    acknowledged_at = models.DateTimeField(blank=True, null=True)
    
    # Error Handling
    error_message = models.TextField(blank=True)
    retry_count = models.IntegerField(default=0)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'crisis_notifications'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['crisis_event', 'status']),
        ]
    
    def __str__(self):
        return f"{self.crisis_event.id} - {self.channel} - {self.status}"
