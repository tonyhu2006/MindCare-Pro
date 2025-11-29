"""
Crisis Serializers for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- 紧急危机响应
- 安全计划管理
- 资源快速访问
"""
from rest_framework import serializers
from .models import (
    CrisisEvent, SafetyPlan, EmergencyContact,
    CrisisResource, CrisisNotification
)


class CrisisAlertSerializer(serializers.Serializer):
    """Crisis alert trigger serializer."""
    
    severity = serializers.ChoiceField(
        choices=['low', 'medium', 'high', 'critical'],
        default='medium'
    )
    description = serializers.CharField(required=False, allow_blank=True)
    location = serializers.CharField(required=False, allow_blank=True)
    needs_immediate_help = serializers.BooleanField(default=False)


class CrisisEventSerializer(serializers.ModelSerializer):
    """Crisis event serializer."""
    
    class Meta:
        model = CrisisEvent
        fields = [
            'id', 'event_type', 'severity', 'trigger_source',
            'description', 'status', 'response_actions',
            'resolved_at', 'resolution_notes',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class CrisisResourceSerializer(serializers.ModelSerializer):
    """Crisis resource serializer."""
    
    class Meta:
        model = CrisisResource
        fields = [
            'id', 'name', 'resource_type', 'description',
            'phone_number', 'website_url', 'hours_of_operation',
            'languages', 'is_24_7', 'country', 'region',
            'is_active'
        ]


class SafetyPlanSerializer(serializers.ModelSerializer):
    """Safety plan serializer."""
    
    class Meta:
        model = SafetyPlan
        fields = [
            'id', 'version', 'warning_signs', 'coping_strategies',
            'social_contacts', 'professional_contacts',
            'safe_environment_steps', 'reasons_for_living',
            'is_active', 'last_reviewed_at', 'next_review_at',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'version', 'created_at', 'updated_at']


class SafetyPlanCreateSerializer(serializers.ModelSerializer):
    """Create/update safety plan."""
    
    class Meta:
        model = SafetyPlan
        fields = [
            'warning_signs', 'coping_strategies',
            'social_contacts', 'professional_contacts',
            'safe_environment_steps', 'reasons_for_living'
        ]


class EmergencyContactSerializer(serializers.ModelSerializer):
    """Emergency contact serializer."""
    
    class Meta:
        model = EmergencyContact
        fields = [
            'id', 'name', 'relationship', 'phone_number',
            'email', 'is_primary', 'can_contact_in_crisis',
            'notes', 'priority_order', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class EmergencyContactCreateSerializer(serializers.ModelSerializer):
    """Create emergency contact."""
    
    class Meta:
        model = EmergencyContact
        fields = [
            'name', 'relationship', 'phone_number',
            'email', 'is_primary', 'can_contact_in_crisis',
            'notes', 'priority_order'
        ]
    
    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class CrisisNotificationSerializer(serializers.ModelSerializer):
    """Crisis notification log serializer."""
    
    class Meta:
        model = CrisisNotification
        fields = [
            'id', 'notification_type', 'recipient_type',
            'recipient_name', 'status', 'sent_at',
            'delivered_at', 'response_received_at'
        ]


class CrisisStatusSerializer(serializers.Serializer):
    """Current crisis status serializer."""
    
    has_active_crisis = serializers.BooleanField()
    active_crisis = CrisisEventSerializer(allow_null=True)
    has_safety_plan = serializers.BooleanField()
    emergency_contacts_count = serializers.IntegerField()
    last_crisis_date = serializers.DateTimeField(allow_null=True)
