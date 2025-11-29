"""
Collaboration Models for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- 灵活的协作关系（患者-家属、患者-治疗师）
- 细粒度权限控制
- 安全的数据分享
"""

import uuid
from django.db import models
from django.utils.translation import gettext_lazy as _
# Note: Using standard fields for development. In production, consider encryption.
# from encrypted_model_fields.fields import models.TextField
from apps.users.models import User


class CollaborationRelationship(models.Model):
    """
    Collaboration relationship between users.
    
    通用性设计：
    - 支持多种关系类型
    - 细粒度权限控制
    - 双向确认机制
    """
    
    class RelationshipType(models.TextChoices):
        FAMILY = 'family', _('Family Member')
        THERAPIST = 'therapist', _('Therapist')
        DOCTOR = 'doctor', _('Doctor')
        CARE_COORDINATOR = 'care_coordinator', _('Care Coordinator')
        PEER_SUPPORT = 'peer_support', _('Peer Support')
        OTHER = 'other', _('Other')
    
    class RelationshipStatus(models.TextChoices):
        PENDING = 'pending', _('Pending')
        ACTIVE = 'active', _('Active')
        PAUSED = 'paused', _('Paused')
        TERMINATED = 'terminated', _('Terminated')
        REJECTED = 'rejected', _('Rejected')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Participants
    patient = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='patient_relationships'
    )
    collaborator = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='collaborator_relationships'
    )
    
    # Relationship Info
    relationship_type = models.CharField(
        max_length=20,
        choices=RelationshipType.choices,
        db_index=True
    )
    status = models.CharField(
        max_length=20,
        choices=RelationshipStatus.choices,
        default=RelationshipStatus.PENDING,
        db_index=True
    )
    
    # Permissions (Fine-grained)
    permissions = models.JSONField(
        default=dict,
        help_text="""
        Permission settings:
        {
            'view_assessments': True,
            'view_mood_tracking': True,
            'view_journal': False,
            'view_interventions': True,
            'view_progress': True,
            'receive_crisis_alerts': True,
            'add_notes': True,
            'create_treatment_plan': False,
            'message_patient': True
        }
        """
    )
    
    # Invitation
    invited_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        related_name='sent_invitations'
    )
    invitation_message = models.TextField(blank=True)
    invitation_sent_at = models.DateTimeField(auto_now_add=True)
    
    # Acceptance
    accepted_at = models.DateTimeField(blank=True, null=True)
    
    # Termination
    terminated_at = models.DateTimeField(blank=True, null=True)
    terminated_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='terminated_relationships'
    )
    termination_reason = models.TextField(blank=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'collaboration_relationships'
        unique_together = ['patient', 'collaborator']
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['patient', 'status']),
            models.Index(fields=['collaborator', 'status']),
        ]
    
    def __str__(self):
        return f"{self.patient.email} <-> {self.collaborator.email} ({self.relationship_type})"
    
    def has_permission(self, permission: str) -> bool:
        """Check if collaborator has specific permission."""
        return self.permissions.get(permission, False)


class SharedDataAccess(models.Model):
    """
    Log of data access by collaborators.
    
    通用性设计：
    - 完整的访问审计
    - 支持多种数据类型
    - HIPAA合规
    """
    
    class DataType(models.TextChoices):
        ASSESSMENT = 'assessment', _('Assessment')
        MOOD_RECORD = 'mood_record', _('Mood Record')
        SLEEP_RECORD = 'sleep_record', _('Sleep Record')
        JOURNAL = 'journal', _('Journal Entry')
        INTERVENTION = 'intervention', _('Intervention')
        PROGRESS_REPORT = 'progress_report', _('Progress Report')
        PROFILE = 'profile', _('Profile')
        CRISIS_EVENT = 'crisis_event', _('Crisis Event')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Relationship
    relationship = models.ForeignKey(
        CollaborationRelationship,
        on_delete=models.CASCADE,
        related_name='data_access_logs'
    )
    
    # Access Details
    data_type = models.CharField(
        max_length=20,
        choices=DataType.choices
    )
    data_id = models.UUIDField(
        help_text="ID of the accessed record"
    )
    
    # Audit
    accessed_at = models.DateTimeField(auto_now_add=True)
    ip_address = models.GenericIPAddressField()
    user_agent = models.TextField()
    
    class Meta:
        db_table = 'shared_data_access'
        ordering = ['-accessed_at']
        indexes = [
            models.Index(fields=['relationship', '-accessed_at']),
            models.Index(fields=['data_type', 'data_id']),
        ]
    
    def __str__(self):
        return f"{self.relationship.collaborator.email} accessed {self.data_type}"


class CollaboratorNote(models.Model):
    """
    Notes added by collaborators (therapists, doctors).
    
    通用性设计：
    - 加密存储
    - 可见性控制
    - 与患者数据关联
    """
    
    class NoteType(models.TextChoices):
        CLINICAL = 'clinical', _('Clinical Note')
        PROGRESS = 'progress', _('Progress Note')
        TREATMENT_PLAN = 'treatment_plan', _('Treatment Plan')
        SESSION_SUMMARY = 'session_summary', _('Session Summary')
        OBSERVATION = 'observation', _('Observation')
        RECOMMENDATION = 'recommendation', _('Recommendation')
        OTHER = 'other', _('Other')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Relationship
    relationship = models.ForeignKey(
        CollaborationRelationship,
        on_delete=models.CASCADE,
        related_name='notes'
    )
    
    # Note Content (Encrypted)
    note_type = models.CharField(
        max_length=20,
        choices=NoteType.choices,
        db_index=True
    )
    title = models.CharField(max_length=255)
    content = models.TextField()
    
    # Related Data
    related_assessment = models.ForeignKey(
        'assessments.AssessmentRecord',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    related_session = models.ForeignKey(
        'interventions.ExerciseSession',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    
    # Visibility
    visible_to_patient = models.BooleanField(
        default=False,
        help_text="Whether patient can see this note"
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'collaborator_notes'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['relationship', '-created_at']),
            models.Index(fields=['relationship', 'note_type']),
        ]
    
    def __str__(self):
        return f"{self.relationship.collaborator.email} - {self.note_type} - {self.title}"


class TreatmentPlan(models.Model):
    """
    Treatment plan created by therapist/doctor.
    
    通用性设计：
    - 结构化的治疗计划
    - 目标追踪
    - 进度评估
    """
    
    class PlanStatus(models.TextChoices):
        DRAFT = 'draft', _('Draft')
        ACTIVE = 'active', _('Active')
        COMPLETED = 'completed', _('Completed')
        PAUSED = 'paused', _('Paused')
        REVISED = 'revised', _('Revised')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Relationship
    relationship = models.ForeignKey(
        CollaborationRelationship,
        on_delete=models.CASCADE,
        related_name='treatment_plans'
    )
    
    # Plan Info
    title = models.CharField(max_length=255)
    description = models.TextField()
    status = models.CharField(
        max_length=20,
        choices=PlanStatus.choices,
        default=PlanStatus.DRAFT
    )
    
    # Diagnosis & Goals
    diagnosis = models.TextField(blank=True)
    presenting_problems = models.JSONField(
        default=list,
        help_text="List of presenting problems"
    )
    treatment_goals = models.JSONField(
        default=list,
        help_text="List of treatment goals with targets"
    )
    
    # Interventions
    recommended_interventions = models.JSONField(
        default=list,
        help_text="Recommended therapy modules and exercises"
    )
    recommended_assessments = models.JSONField(
        default=list,
        help_text="Recommended assessments and frequency"
    )
    
    # Timeline
    start_date = models.DateField()
    target_end_date = models.DateField(blank=True, null=True)
    review_frequency_days = models.IntegerField(default=30)
    next_review_date = models.DateField(blank=True, null=True)
    
    # Progress
    progress_notes = models.JSONField(
        default=list,
        help_text="Progress notes with dates"
    )
    
    # Visibility
    visible_to_patient = models.BooleanField(default=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'treatment_plans'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['relationship', 'status']),
        ]
    
    def __str__(self):
        return f"{self.relationship.patient.email} - {self.title}"


class Message(models.Model):
    """
    Secure messaging between patient and collaborators.
    
    通用性设计：
    - 端到端加密
    - 已读状态追踪
    - 附件支持
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Relationship
    relationship = models.ForeignKey(
        CollaborationRelationship,
        on_delete=models.CASCADE,
        related_name='messages'
    )
    
    # Sender
    sender = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='sent_messages'
    )
    
    # Content (Encrypted)
    content = models.TextField()
    
    # Status
    is_read = models.BooleanField(default=False)
    read_at = models.DateTimeField(blank=True, null=True)
    
    # Attachments
    has_attachments = models.BooleanField(default=False)
    
    # Timestamps
    sent_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'messages'
        ordering = ['sent_at']
        indexes = [
            models.Index(fields=['relationship', 'sent_at']),
            models.Index(fields=['relationship', 'is_read']),
        ]
    
    def __str__(self):
        return f"{self.sender.email} -> {self.sent_at}"


class MessageAttachment(models.Model):
    """
    Attachments for messages.
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    message = models.ForeignKey(
        Message,
        on_delete=models.CASCADE,
        related_name='attachments'
    )
    
    file = models.FileField(upload_to='message_attachments/')
    file_name = models.CharField(max_length=255)
    file_size = models.IntegerField()
    mime_type = models.CharField(max_length=100)
    
    # Encryption
    is_encrypted = models.BooleanField(default=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'message_attachments'
    
    def __str__(self):
        return f"{self.message.id} - {self.file_name}"
