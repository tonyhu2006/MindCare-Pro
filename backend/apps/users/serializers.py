"""
User Serializers for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- 完整的用户信息管理
- 隐私保护
- 角色特定的字段
"""
from rest_framework import serializers
from .models import User, UserProfile, TherapistProfile, InformedConsent


class UserSerializer(serializers.ModelSerializer):
    """Basic user serializer."""
    
    full_name = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = [
            'id', 'email', 'first_name', 'last_name', 'full_name',
            'role', 'avatar', 'timezone', 'language',
            'mfa_enabled', 'created_at'
        ]
        read_only_fields = ['id', 'email', 'role', 'created_at']
    
    def get_full_name(self, obj):
        return obj.get_full_name()


class UserDetailSerializer(serializers.ModelSerializer):
    """Detailed user serializer with profile."""
    
    full_name = serializers.SerializerMethodField()
    profile = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = [
            'id', 'email', 'first_name', 'last_name', 'full_name',
            'role', 'avatar', 'bio', 'timezone', 'language',
            'date_of_birth', 'mfa_enabled',
            'data_sharing_consent', 'analytics_consent', 'marketing_consent',
            'preferences', 'profile', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'email', 'role', 'created_at', 'updated_at']
    
    def get_full_name(self, obj):
        return obj.get_full_name()
    
    def get_profile(self, obj):
        if obj.role == User.Role.PATIENT and hasattr(obj, 'profile'):
            return UserProfileSerializer(obj.profile).data
        elif obj.role in [User.Role.THERAPIST, User.Role.DOCTOR] and hasattr(obj, 'therapist_profile'):
            return TherapistProfileSerializer(obj.therapist_profile).data
        return None


class UserUpdateSerializer(serializers.ModelSerializer):
    """User update serializer."""
    
    class Meta:
        model = User
        fields = [
            'first_name', 'last_name', 'avatar', 'bio',
            'timezone', 'language', 'date_of_birth', 'preferences'
        ]


class UserProfileSerializer(serializers.ModelSerializer):
    """Patient profile serializer."""
    
    class Meta:
        model = UserProfile
        fields = [
            'emergency_contact_name', 'emergency_contact_phone',
            'emergency_contact_relationship',
            'diagnoses', 'medications', 'allergies',
            'preferred_therapy_methods', 'treatment_goals',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']


class UserProfileUpdateSerializer(serializers.ModelSerializer):
    """Patient profile update serializer."""
    
    class Meta:
        model = UserProfile
        fields = [
            'emergency_contact_name', 'emergency_contact_phone',
            'emergency_contact_relationship',
            'diagnoses', 'medications', 'allergies',
            'preferred_therapy_methods', 'treatment_goals'
        ]


class TherapistProfileSerializer(serializers.ModelSerializer):
    """Therapist profile serializer."""
    
    class Meta:
        model = TherapistProfile
        fields = [
            'license_number', 'license_state', 'license_expiry',
            'specializations', 'therapy_approaches',
            'practice_name', 'practice_address', 'consultation_fee',
            'available_for_new_patients', 'max_patients',
            'verified', 'verified_at',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['verified', 'verified_at', 'created_at', 'updated_at']


class ConsentSerializer(serializers.ModelSerializer):
    """Informed consent serializer."""
    
    class Meta:
        model = InformedConsent
        fields = [
            'id', 'consent_type', 'version', 'agreed', 'agreed_at'
        ]
        read_only_fields = ['id', 'agreed_at']


class ConsentCreateSerializer(serializers.ModelSerializer):
    """Create consent serializer."""
    
    class Meta:
        model = InformedConsent
        fields = ['consent_type', 'version', 'agreed']
    
    def create(self, validated_data):
        request = self.context.get('request')
        user = request.user
        
        # Get IP and user agent
        ip_address = self._get_client_ip(request)
        user_agent = request.META.get('HTTP_USER_AGENT', '')
        
        consent = InformedConsent.objects.create(
            user=user,
            ip_address=ip_address,
            user_agent=user_agent,
            **validated_data
        )
        return consent
    
    def _get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            return x_forwarded_for.split(',')[0].strip()
        return request.META.get('REMOTE_ADDR', '0.0.0.0')


class UserSettingsSerializer(serializers.Serializer):
    """User settings serializer."""
    
    timezone = serializers.CharField(max_length=50)
    language = serializers.CharField(max_length=10)
    data_sharing_consent = serializers.BooleanField()
    analytics_consent = serializers.BooleanField()
    marketing_consent = serializers.BooleanField()
    preferences = serializers.JSONField(required=False)
