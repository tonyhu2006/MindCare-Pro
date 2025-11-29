"""
Collaboration Serializers for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- 灵活的协作关系
- 细粒度权限控制
- 安全的数据共享
"""
from rest_framework import serializers
from apps.users.models import User
from .models import (
    CollaborationRelationship, SharedDataAccess,
    CollaboratorNote, TreatmentPlan, Message, MessageAttachment
)


class CollaboratorUserSerializer(serializers.ModelSerializer):
    """Simplified user serializer for collaborators."""
    
    full_name = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = ['id', 'email', 'first_name', 'last_name', 'full_name', 'role', 'avatar']
    
    def get_full_name(self, obj):
        return obj.get_full_name()


class CollaborationRelationshipSerializer(serializers.ModelSerializer):
    """Collaboration relationship serializer."""
    
    patient = CollaboratorUserSerializer(read_only=True)
    collaborator = CollaboratorUserSerializer(read_only=True)
    
    class Meta:
        model = CollaborationRelationship
        fields = [
            'id', 'patient', 'collaborator', 'relationship_type',
            'status', 'permissions', 'custom_permissions',
            'started_at', 'expires_at', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'started_at', 'created_at', 'updated_at']


class CollaborationInviteSerializer(serializers.Serializer):
    """Invite collaborator serializer."""
    
    email = serializers.EmailField(required=True)
    relationship_type = serializers.ChoiceField(
        choices=['therapist', 'doctor', 'family', 'caregiver', 'other']
    )
    permissions = serializers.ListField(
        child=serializers.CharField(),
        required=False,
        default=['view_progress']
    )
    message = serializers.CharField(required=False, allow_blank=True)


class CollaborationAcceptSerializer(serializers.Serializer):
    """Accept collaboration invitation."""
    
    token = serializers.CharField(required=True)


class PermissionUpdateSerializer(serializers.Serializer):
    """Update collaboration permissions."""
    
    permissions = serializers.ListField(
        child=serializers.CharField()
    )


class SharedDataAccessSerializer(serializers.ModelSerializer):
    """Shared data access log serializer."""
    
    accessor = CollaboratorUserSerializer(read_only=True)
    
    class Meta:
        model = SharedDataAccess
        fields = [
            'id', 'accessor', 'data_type', 'data_id',
            'access_type', 'accessed_at', 'ip_address'
        ]


class CollaboratorNoteSerializer(serializers.ModelSerializer):
    """Collaborator note serializer."""
    
    author = CollaboratorUserSerializer(read_only=True)
    
    class Meta:
        model = CollaboratorNote
        fields = [
            'id', 'author', 'note_type', 'title', 'content',
            'is_private', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'author', 'created_at', 'updated_at']


class CollaboratorNoteCreateSerializer(serializers.ModelSerializer):
    """Create collaborator note."""
    
    class Meta:
        model = CollaboratorNote
        fields = ['note_type', 'title', 'content', 'is_private']


class TreatmentPlanSerializer(serializers.ModelSerializer):
    """Treatment plan serializer."""
    
    created_by = CollaboratorUserSerializer(read_only=True)
    
    class Meta:
        model = TreatmentPlan
        fields = [
            'id', 'created_by', 'title', 'description',
            'goals', 'interventions', 'progress_notes',
            'status', 'start_date', 'target_end_date',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_by', 'created_at', 'updated_at']


class TreatmentPlanCreateSerializer(serializers.ModelSerializer):
    """Create treatment plan."""
    
    class Meta:
        model = TreatmentPlan
        fields = [
            'title', 'description', 'goals', 'interventions',
            'start_date', 'target_end_date'
        ]


class MessageAttachmentSerializer(serializers.ModelSerializer):
    """Message attachment serializer."""
    
    class Meta:
        model = MessageAttachment
        fields = ['id', 'attachment_type', 'file_url', 'file_name', 'file_size']


class MessageSerializer(serializers.ModelSerializer):
    """Message serializer."""
    
    sender = CollaboratorUserSerializer(read_only=True)
    attachments = MessageAttachmentSerializer(many=True, read_only=True)
    
    class Meta:
        model = Message
        fields = [
            'id', 'sender', 'content', 'message_type',
            'is_read', 'read_at', 'attachments',
            'created_at'
        ]
        read_only_fields = ['id', 'sender', 'is_read', 'read_at', 'created_at']


class MessageCreateSerializer(serializers.Serializer):
    """Create message serializer."""
    
    recipient_id = serializers.UUIDField(required=True)
    content = serializers.CharField(required=True)
    message_type = serializers.ChoiceField(
        choices=['text', 'appointment', 'reminder', 'alert'],
        default='text'
    )


class ConversationSerializer(serializers.Serializer):
    """Conversation summary serializer."""
    
    participant = CollaboratorUserSerializer()
    last_message = MessageSerializer()
    unread_count = serializers.IntegerField()
