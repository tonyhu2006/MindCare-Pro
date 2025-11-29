"""
Notification Serializers for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- 多渠道通知
- 用户偏好设置
- 定时提醒
"""
from rest_framework import serializers
from .models import Notification, NotificationPreference, ScheduledReminder, PushToken


class NotificationSerializer(serializers.ModelSerializer):
    """Notification serializer."""
    
    class Meta:
        model = Notification
        fields = [
            'id', 'notification_type', 'title', 'message',
            'data', 'priority', 'is_read', 'read_at',
            'action_url', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class NotificationPreferenceSerializer(serializers.ModelSerializer):
    """Notification preference serializer."""
    
    class Meta:
        model = NotificationPreference
        fields = [
            'id', 'notification_type', 'email_enabled', 'push_enabled',
            'sms_enabled', 'in_app_enabled', 'quiet_hours_start',
            'quiet_hours_end', 'frequency', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class NotificationPreferenceUpdateSerializer(serializers.ModelSerializer):
    """Update notification preference."""
    
    class Meta:
        model = NotificationPreference
        fields = [
            'email_enabled', 'push_enabled', 'sms_enabled', 'in_app_enabled',
            'quiet_hours_start', 'quiet_hours_end', 'frequency'
        ]


class ScheduledReminderSerializer(serializers.ModelSerializer):
    """Scheduled reminder serializer."""
    
    class Meta:
        model = ScheduledReminder
        fields = [
            'id', 'reminder_type', 'title', 'message',
            'scheduled_time', 'repeat_pattern', 'repeat_days',
            'is_active', 'last_sent_at', 'next_scheduled_at',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'last_sent_at', 'next_scheduled_at', 'created_at', 'updated_at']


class ScheduledReminderCreateSerializer(serializers.ModelSerializer):
    """Create scheduled reminder."""
    
    class Meta:
        model = ScheduledReminder
        fields = [
            'reminder_type', 'title', 'message',
            'scheduled_time', 'repeat_pattern', 'repeat_days', 'is_active'
        ]
    
    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class PushTokenSerializer(serializers.ModelSerializer):
    """Push token serializer."""
    
    class Meta:
        model = PushToken
        fields = ['id', 'token', 'device_type', 'device_name', 'is_active', 'created_at']
        read_only_fields = ['id', 'created_at']


class PushTokenCreateSerializer(serializers.Serializer):
    """Register push token."""
    
    token = serializers.CharField(required=True)
    device_type = serializers.ChoiceField(
        choices=['ios', 'android', 'web'],
        required=True
    )
    device_name = serializers.CharField(required=False, allow_blank=True)


class MarkReadSerializer(serializers.Serializer):
    """Mark notifications as read."""
    
    notification_ids = serializers.ListField(
        child=serializers.UUIDField(),
        required=False
    )
    mark_all = serializers.BooleanField(default=False)


class NotificationSettingsSerializer(serializers.Serializer):
    """Global notification settings."""
    
    notifications_enabled = serializers.BooleanField()
    email_notifications = serializers.BooleanField()
    push_notifications = serializers.BooleanField()
    sms_notifications = serializers.BooleanField()
    quiet_hours_enabled = serializers.BooleanField()
    quiet_hours_start = serializers.TimeField(allow_null=True)
    quiet_hours_end = serializers.TimeField(allow_null=True)


class UnreadCountSerializer(serializers.Serializer):
    """Unread notification count."""
    
    total = serializers.IntegerField()
    by_type = serializers.DictField()
