"""
Authentication Serializers for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- 安全的用户注册和登录
- JWT令牌管理
- MFA支持
"""
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken
from apps.users.models import User, InformedConsent


class RegisterSerializer(serializers.ModelSerializer):
    """User registration serializer."""
    
    password = serializers.CharField(
        write_only=True,
        required=True,
        validators=[validate_password],
        style={'input_type': 'password'}
    )
    password_confirm = serializers.CharField(
        write_only=True,
        required=True,
        style={'input_type': 'password'}
    )
    
    # Required consents
    terms_accepted = serializers.BooleanField(required=True)
    privacy_accepted = serializers.BooleanField(required=True)
    
    class Meta:
        model = User
        fields = [
            'email', 'password', 'password_confirm',
            'first_name', 'last_name',
            'terms_accepted', 'privacy_accepted'
        ]
        extra_kwargs = {
            'first_name': {'required': True},
            'last_name': {'required': True},
        }
    
    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError({
                'password_confirm': "Passwords do not match."
            })
        
        if not attrs.get('terms_accepted'):
            raise serializers.ValidationError({
                'terms_accepted': "You must accept the terms of service."
            })
        
        if not attrs.get('privacy_accepted'):
            raise serializers.ValidationError({
                'privacy_accepted': "You must accept the privacy policy."
            })
        
        return attrs
    
    def create(self, validated_data):
        # Remove non-model fields
        validated_data.pop('password_confirm')
        terms_accepted = validated_data.pop('terms_accepted')
        privacy_accepted = validated_data.pop('privacy_accepted')
        
        # Get tenant from request context
        request = self.context.get('request')
        tenant_id = getattr(request, 'tenant_id', None)
        
        # Create user
        user = User.objects.create_user(
            username=validated_data['email'],
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            role=User.Role.PATIENT,
            tenant_id=tenant_id,
        )
        
        # Record consents
        ip_address = self._get_client_ip(request)
        user_agent = request.META.get('HTTP_USER_AGENT', '') if request else ''
        
        InformedConsent.objects.create(
            user=user,
            consent_type='terms_of_service',
            version='1.0',
            agreed=True,
            ip_address=ip_address,
            user_agent=user_agent,
        )
        InformedConsent.objects.create(
            user=user,
            consent_type='privacy_policy',
            version='1.0',
            agreed=True,
            ip_address=ip_address,
            user_agent=user_agent,
        )
        
        return user
    
    def _get_client_ip(self, request):
        if not request:
            return '0.0.0.0'
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            return x_forwarded_for.split(',')[0].strip()
        return request.META.get('REMOTE_ADDR', '0.0.0.0')


class LoginSerializer(serializers.Serializer):
    """User login serializer."""
    
    email = serializers.EmailField(required=True)
    password = serializers.CharField(
        required=True,
        write_only=True,
        style={'input_type': 'password'}
    )
    
    def validate(self, attrs):
        email = attrs.get('email')
        password = attrs.get('password')
        
        if email and password:
            user = authenticate(
                request=self.context.get('request'),
                username=email,
                password=password
            )
            
            if not user:
                raise serializers.ValidationError(
                    "Invalid email or password.",
                    code='authentication'
                )
            
            if not user.is_active:
                raise serializers.ValidationError(
                    "Account is disabled.",
                    code='authentication'
                )
            
            # Check if account is locked
            if user.account_locked_until:
                from django.utils import timezone
                if user.account_locked_until > timezone.now():
                    raise serializers.ValidationError(
                        "Account is temporarily locked. Please try again later.",
                        code='authentication'
                    )
            
            attrs['user'] = user
        else:
            raise serializers.ValidationError(
                "Email and password are required.",
                code='authentication'
            )
        
        return attrs


class TokenResponseSerializer(serializers.Serializer):
    """JWT token response."""
    
    access = serializers.CharField()
    refresh = serializers.CharField()
    user = serializers.SerializerMethodField()
    requires_mfa = serializers.BooleanField(default=False)
    
    def get_user(self, obj):
        user = obj.get('user')
        if user:
            return {
                'id': str(user.id),
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'role': user.role,
            }
        return None


class PasswordResetRequestSerializer(serializers.Serializer):
    """Password reset request."""
    
    email = serializers.EmailField(required=True)
    
    def validate_email(self, value):
        # Always return success to prevent email enumeration
        return value


class PasswordResetConfirmSerializer(serializers.Serializer):
    """Password reset confirmation."""
    
    token = serializers.CharField(required=True)
    password = serializers.CharField(
        required=True,
        validators=[validate_password],
        style={'input_type': 'password'}
    )
    password_confirm = serializers.CharField(
        required=True,
        style={'input_type': 'password'}
    )
    
    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError({
                'password_confirm': "Passwords do not match."
            })
        return attrs


class PasswordChangeSerializer(serializers.Serializer):
    """Password change for authenticated users."""
    
    current_password = serializers.CharField(
        required=True,
        style={'input_type': 'password'}
    )
    new_password = serializers.CharField(
        required=True,
        validators=[validate_password],
        style={'input_type': 'password'}
    )
    new_password_confirm = serializers.CharField(
        required=True,
        style={'input_type': 'password'}
    )
    
    def validate(self, attrs):
        if attrs['new_password'] != attrs['new_password_confirm']:
            raise serializers.ValidationError({
                'new_password_confirm': "Passwords do not match."
            })
        return attrs
    
    def validate_current_password(self, value):
        user = self.context['request'].user
        if not user.check_password(value):
            raise serializers.ValidationError("Current password is incorrect.")
        return value


class MFAEnableSerializer(serializers.Serializer):
    """Enable MFA."""
    
    password = serializers.CharField(
        required=True,
        style={'input_type': 'password'}
    )
    
    def validate_password(self, value):
        user = self.context['request'].user
        if not user.check_password(value):
            raise serializers.ValidationError("Password is incorrect.")
        return value


class MFAVerifySerializer(serializers.Serializer):
    """Verify MFA token."""
    
    token = serializers.CharField(required=True, max_length=6, min_length=6)


class MFASetupResponseSerializer(serializers.Serializer):
    """MFA setup response with QR code."""
    
    secret = serializers.CharField()
    qr_code = serializers.CharField()
    backup_codes = serializers.ListField(child=serializers.CharField())
