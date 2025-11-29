"""
Notification Models for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- 多渠道通知（推送、邮件、短信、应用内）
- 可配置的通知偏好
- 智能提醒系统
"""

import uuid
from django.db import models
from django.utils.translation import gettext_lazy as _
from apps.users.models import User


class Notification(models.Model):
    """
    User notification record.
    
    通用性设计：
    - 支持多种通知类型
    - 多渠道发送
    - 已读状态追踪
    """
    
    class NotificationType(models.TextChoices):
        REMINDER = 'reminder', _('Reminder')
        ASSESSMENT_DUE = 'assessment_due', _('Assessment Due')
        ACHIEVEMENT = 'achievement', _('Achievement')
        MILESTONE = 'milestone', _('Milestone')
        CRISIS_ALERT = 'crisis_alert', _('Crisis Alert')
        MESSAGE = 'message', _('New Message')
        COLLABORATION = 'collaboration', _('Collaboration Update')
        SYSTEM = 'system', _('System Notification')
        CONTENT = 'content', _('New Content')
        STREAK = 'streak', _('Streak Update')
    
    class Priority(models.TextChoices):
        LOW = 'low', _('Low')
        NORMAL = 'normal', _('Normal')
        HIGH = 'high', _('High')
        URGENT = 'urgent', _('Urgent')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Recipient
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='notifications'
    )
    
    # Notification Content
    notification_type = models.CharField(
        max_length=20,
        choices=NotificationType.choices,
        db_index=True
    )
    title = models.CharField(max_length=255)
    message = models.TextField()
    
    # Priority
    priority = models.CharField(
        max_length=10,
        choices=Priority.choices,
        default=Priority.NORMAL
    )
    
    # Action
    action_url = models.CharField(max_length=500, blank=True)
    action_data = models.JSONField(
        default=dict,
        blank=True,
        help_text="Additional data for the action"
    )
    
    # Status
    is_read = models.BooleanField(default=False, db_index=True)
    read_at = models.DateTimeField(blank=True, null=True)
    
    # Delivery
    channels_sent = models.JSONField(
        default=list,
        help_text="Channels notification was sent through"
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    expires_at = models.DateTimeField(blank=True, null=True)
    
    class Meta:
        db_table = 'notifications'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'is_read', '-created_at']),
            models.Index(fields=['user', 'notification_type', '-created_at']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.notification_type} - {self.title}"


class NotificationPreference(models.Model):
    """
    User notification preferences.
    
    通用性设计：
    - 按类型配置
    - 多渠道控制
    - 静音时段
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='notification_preferences'
    )
    
    # Global Settings
    notifications_enabled = models.BooleanField(default=True)
    
    # Channel Preferences
    push_enabled = models.BooleanField(default=True)
    email_enabled = models.BooleanField(default=True)
    sms_enabled = models.BooleanField(default=False)
    in_app_enabled = models.BooleanField(default=True)
    
    # Type-specific Preferences
    type_preferences = models.JSONField(
        default=dict,
        help_text="""
        Per-type settings:
        {
            'reminder': {'push': True, 'email': False, 'sms': False},
            'assessment_due': {'push': True, 'email': True, 'sms': False},
            'crisis_alert': {'push': True, 'email': True, 'sms': True},
            ...
        }
        """
    )
    
    # Quiet Hours
    quiet_hours_enabled = models.BooleanField(default=False)
    quiet_hours_start = models.TimeField(blank=True, null=True)
    quiet_hours_end = models.TimeField(blank=True, null=True)
    quiet_hours_timezone = models.CharField(max_length=50, default='UTC')
    
    # Frequency Limits
    max_daily_notifications = models.IntegerField(default=20)
    digest_mode = models.BooleanField(
        default=False,
        help_text="Batch notifications into daily digest"
    )
    digest_time = models.TimeField(blank=True, null=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'notification_preferences'
    
    def __str__(self):
        return f"Notification Preferences for {self.user.email}"


class ScheduledReminder(models.Model):
    """
    Scheduled reminders for users.
    
    通用性设计：
    - 灵活的调度选项
    - 智能时间调整
    - 重复模式支持
    """
    
    class ReminderType(models.TextChoices):
        JOURNAL = 'journal', _('Journal Reminder')
        MOOD_CHECK = 'mood_check', _('Mood Check-in')
        MEDITATION = 'meditation', _('Meditation Reminder')
        EXERCISE = 'exercise', _('Exercise Reminder')
        MEDICATION = 'medication', _('Medication Reminder')
        ASSESSMENT = 'assessment', _('Assessment Reminder')
        SLEEP = 'sleep', _('Sleep Reminder')
        CUSTOM = 'custom', _('Custom Reminder')
    
    class RepeatPattern(models.TextChoices):
        ONCE = 'once', _('Once')
        DAILY = 'daily', _('Daily')
        WEEKDAYS = 'weekdays', _('Weekdays')
        WEEKENDS = 'weekends', _('Weekends')
        WEEKLY = 'weekly', _('Weekly')
        BIWEEKLY = 'biweekly', _('Bi-weekly')
        MONTHLY = 'monthly', _('Monthly')
        CUSTOM = 'custom', _('Custom')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='scheduled_reminders'
    )
    
    # Reminder Info
    reminder_type = models.CharField(
        max_length=20,
        choices=ReminderType.choices,
        db_index=True
    )
    title = models.CharField(max_length=255)
    message = models.TextField()
    
    # Schedule
    scheduled_time = models.TimeField()
    timezone = models.CharField(max_length=50, default='UTC')
    
    # Repeat Pattern
    repeat_pattern = models.CharField(
        max_length=20,
        choices=RepeatPattern.choices,
        default=RepeatPattern.DAILY
    )
    repeat_days = models.JSONField(
        default=list,
        blank=True,
        help_text="For custom pattern: [0, 1, 2, 3, 4] (Mon-Fri)"
    )
    
    # Date Range
    start_date = models.DateField()
    end_date = models.DateField(blank=True, null=True)
    
    # Status
    is_active = models.BooleanField(default=True)
    
    # Tracking
    last_sent_at = models.DateTimeField(blank=True, null=True)
    next_scheduled_at = models.DateTimeField(db_index=True)
    times_sent = models.IntegerField(default=0)
    times_acted_on = models.IntegerField(default=0)
    
    # Smart Scheduling
    smart_scheduling = models.BooleanField(
        default=False,
        help_text="Adjust time based on user behavior"
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'scheduled_reminders'
        ordering = ['next_scheduled_at']
        indexes = [
            models.Index(fields=['user', 'is_active', 'next_scheduled_at']),
            models.Index(fields=['next_scheduled_at', 'is_active']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.reminder_type} - {self.scheduled_time}"


class PushToken(models.Model):
    """
    Push notification tokens for devices.
    """
    
    class Platform(models.TextChoices):
        IOS = 'ios', _('iOS')
        ANDROID = 'android', _('Android')
        WEB = 'web', _('Web')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='push_tokens'
    )
    
    # Token
    token = models.TextField(unique=True)
    platform = models.CharField(
        max_length=10,
        choices=Platform.choices
    )
    
    # Device Info
    device_id = models.CharField(max_length=255, blank=True)
    device_name = models.CharField(max_length=255, blank=True)
    
    # Status
    is_active = models.BooleanField(default=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    last_used_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'push_tokens'
        indexes = [
            models.Index(fields=['user', 'is_active']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.platform} - {self.device_name}"
