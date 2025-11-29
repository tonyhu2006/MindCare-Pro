"""
User Models for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- 支持多角色系统（患者、家属、咨询师、医生、管理员）
- UUID主键支持分布式架构
- 细粒度权限控制
- 审计追踪
"""

import uuid
from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils.translation import gettext_lazy as _
# Note: Using standard fields for development. In production, consider encryption.
# from encrypted_model_fields.fields import models.CharField, EncryptedTextField


class User(AbstractUser):
    """
    Custom User Model with multi-role support.
    
    通用性设计：
    - 支持多种用户角色
    - 可扩展的配置字段
    - 完整的审计追踪
    """
    
    class Role(models.TextChoices):
        PATIENT = 'patient', _('Patient')
        FAMILY = 'family', _('Family Member')
        THERAPIST = 'therapist', _('Therapist')
        DOCTOR = 'doctor', _('Doctor')
        ADMIN = 'admin', _('Administrator')
    
    # Primary Key
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Basic Information
    email = models.EmailField(_('email address'), unique=True)
    phone = models.CharField(max_length=20, blank=True, null=True)
    date_of_birth = models.DateField(blank=True, null=True)
    
    # Role & Tenant
    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.PATIENT,
        db_index=True
    )
    tenant = models.ForeignKey(
        'tenants.Tenant',
        on_delete=models.CASCADE,
        related_name='users',
        null=True,
        blank=True
    )
    
    # Profile
    avatar = models.ImageField(upload_to='avatars/', blank=True, null=True)
    bio = models.TextField(blank=True)
    timezone = models.CharField(max_length=50, default='UTC')
    language = models.CharField(max_length=10, default='en')
    
    # Privacy & Consent
    data_sharing_consent = models.BooleanField(default=False)
    analytics_consent = models.BooleanField(default=False)
    marketing_consent = models.BooleanField(default=False)
    
    # Security
    mfa_enabled = models.BooleanField(default=False)
    last_login_ip = models.GenericIPAddressField(blank=True, null=True)
    failed_login_attempts = models.IntegerField(default=0)
    account_locked_until = models.DateTimeField(blank=True, null=True)
    
    # Preferences (JSON for flexibility)
    preferences = models.JSONField(default=dict, blank=True)
    
    # Audit Fields
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    deleted_at = models.DateTimeField(blank=True, null=True)  # Soft delete
    
    class Meta:
        db_table = 'users'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['email']),
            models.Index(fields=['role', 'tenant']),
            models.Index(fields=['created_at']),
        ]
    
    def __str__(self):
        return f"{self.get_full_name()} ({self.email})"
    
    @property
    def is_patient(self):
        return self.role == self.Role.PATIENT
    
    @property
    def is_therapist(self):
        return self.role == self.Role.THERAPIST
    
    @property
    def is_doctor(self):
        return self.role == self.Role.DOCTOR
    
    def has_permission(self, permission: str) -> bool:
        """Check if user has specific permission based on role."""
        from apps.core.permissions import ROLE_PERMISSIONS
        return permission in ROLE_PERMISSIONS.get(self.role, [])


class UserProfile(models.Model):
    """
    Extended user profile for patients.
    
    通用性设计：
    - 可扩展的健康信息
    - 支持多种治疗方法的配置
    """
    
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='profile',
        primary_key=True
    )
    
    # Health Information (Encrypted)
    emergency_contact_name = models.CharField(max_length=255, blank=True)
    emergency_contact_phone = models.CharField(max_length=20, blank=True)
    emergency_contact_relationship = models.CharField(max_length=50, blank=True)
    
    # Medical History
    diagnoses = models.JSONField(default=list, blank=True)
    medications = models.JSONField(default=list, blank=True)
    allergies = models.JSONField(default=list, blank=True)
    
    # Treatment Preferences
    preferred_therapy_methods = models.JSONField(default=list, blank=True)
    treatment_goals = models.TextField(blank=True)
    
    # Risk Assessment
    suicide_risk_level = models.CharField(
        max_length=20,
        choices=[
            ('none', 'None'),
            ('low', 'Low'),
            ('moderate', 'Moderate'),
            ('high', 'High'),
            ('imminent', 'Imminent'),
        ],
        default='none'
    )
    last_risk_assessment = models.DateTimeField(blank=True, null=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'user_profiles'
    
    def __str__(self):
        return f"Profile for {self.user.email}"


class TherapistProfile(models.Model):
    """
    Extended profile for therapists and doctors.
    """
    
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='therapist_profile',
        primary_key=True
    )
    
    # Professional Information
    license_number = models.CharField(max_length=100)
    license_state = models.CharField(max_length=50)
    license_expiry = models.DateField()
    
    # Specializations
    specializations = models.JSONField(default=list)
    therapy_approaches = models.JSONField(default=list)
    
    # Practice Information
    practice_name = models.CharField(max_length=255, blank=True)
    practice_address = models.TextField(blank=True)
    consultation_fee = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        blank=True,
        null=True
    )
    
    # Availability
    available_for_new_patients = models.BooleanField(default=True)
    max_patients = models.IntegerField(default=50)
    
    # Verification
    verified = models.BooleanField(default=False)
    verified_at = models.DateTimeField(blank=True, null=True)
    verified_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        related_name='verified_therapists'
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'therapist_profiles'
    
    def __str__(self):
        return f"Therapist Profile for {self.user.get_full_name()}"


class InformedConsent(models.Model):
    """
    Track user consent for various purposes (GDPR/HIPAA compliance).
    
    通用性设计：
    - 可扩展的同意类型
    - 完整的审计追踪
    - 支持版本管理
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='consents')
    
    consent_type = models.CharField(
        max_length=50,
        choices=[
            ('terms_of_service', 'Terms of Service'),
            ('privacy_policy', 'Privacy Policy'),
            ('disclaimer', 'Disclaimer'),
            ('data_usage', 'Data Usage'),
            ('research', 'Research Participation'),
            ('marketing', 'Marketing Communications'),
        ]
    )
    
    version = models.CharField(max_length=20)
    agreed = models.BooleanField(default=False)
    agreed_at = models.DateTimeField(auto_now_add=True)
    
    # Audit
    ip_address = models.GenericIPAddressField()
    user_agent = models.TextField()
    
    class Meta:
        db_table = 'informed_consents'
        unique_together = ['user', 'consent_type', 'version']
        ordering = ['-agreed_at']
        indexes = [
            models.Index(fields=['user', 'consent_type']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.consent_type} v{self.version}"
