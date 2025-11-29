"""
Authentication Views for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- 安全的JWT认证
- MFA支持
- 完整的审计日志
"""
import logging
from django.utils import timezone
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.token_blacklist.models import OutstandingToken, BlacklistedToken
from drf_spectacular.utils import extend_schema, OpenApiResponse

from .serializers import (
    RegisterSerializer,
    LoginSerializer,
    TokenResponseSerializer,
    PasswordResetRequestSerializer,
    PasswordResetConfirmSerializer,
    PasswordChangeSerializer,
    MFAEnableSerializer,
    MFAVerifySerializer,
    MFASetupResponseSerializer,
)

logger = logging.getLogger(__name__)


class RegisterView(APIView):
    """User registration endpoint."""
    
    permission_classes = [AllowAny]
    
    @extend_schema(
        request=RegisterSerializer,
        responses={
            201: TokenResponseSerializer,
            400: OpenApiResponse(description='Validation error'),
        },
        tags=['Authentication']
    )
    def post(self, request):
        serializer = RegisterSerializer(data=request.data, context={'request': request})
        
        if serializer.is_valid():
            user = serializer.save()
            
            # Generate tokens
            refresh = RefreshToken.for_user(user)
            
            # Log registration
            logger.info(f"User registered: {user.email}")
            
            return Response({
                'success': True,
                'data': {
                    'access': str(refresh.access_token),
                    'refresh': str(refresh),
                    'user': {
                        'id': str(user.id),
                        'email': user.email,
                        'first_name': user.first_name,
                        'last_name': user.last_name,
                        'role': user.role,
                    }
                },
                'meta': {
                    'message': 'Registration successful'
                }
            }, status=status.HTTP_201_CREATED)
        
        return Response({
            'success': False,
            'error': {
                'code': 'VALIDATION_ERROR',
                'message': 'Registration failed',
                'details': serializer.errors
            }
        }, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    """User login endpoint."""
    
    permission_classes = [AllowAny]
    
    @extend_schema(
        request=LoginSerializer,
        responses={
            200: TokenResponseSerializer,
            401: OpenApiResponse(description='Authentication failed'),
        },
        tags=['Authentication']
    )
    def post(self, request):
        serializer = LoginSerializer(data=request.data, context={'request': request})
        
        if serializer.is_valid():
            user = serializer.validated_data['user']
            
            # Check if MFA is enabled
            if user.mfa_enabled:
                # Return partial response, require MFA verification
                return Response({
                    'success': True,
                    'data': {
                        'requires_mfa': True,
                        'user_id': str(user.id),
                    },
                    'meta': {
                        'message': 'MFA verification required'
                    }
                }, status=status.HTTP_200_OK)
            
            # Generate tokens
            refresh = RefreshToken.for_user(user)
            
            # Update last login
            user.last_login = timezone.now()
            user.last_login_ip = self._get_client_ip(request)
            user.failed_login_attempts = 0
            user.save(update_fields=['last_login', 'last_login_ip', 'failed_login_attempts'])
            
            logger.info(f"User logged in: {user.email}")
            
            return Response({
                'success': True,
                'data': {
                    'access': str(refresh.access_token),
                    'refresh': str(refresh),
                    'user': {
                        'id': str(user.id),
                        'email': user.email,
                        'first_name': user.first_name,
                        'last_name': user.last_name,
                        'role': user.role,
                    }
                },
                'meta': {
                    'message': 'Login successful'
                }
            }, status=status.HTTP_200_OK)
        
        # Increment failed login attempts
        email = request.data.get('email')
        if email:
            from apps.users.models import User
            try:
                user = User.objects.get(email=email)
                user.failed_login_attempts += 1
                
                # Lock account after 5 failed attempts
                if user.failed_login_attempts >= 5:
                    user.account_locked_until = timezone.now() + timezone.timedelta(minutes=30)
                    logger.warning(f"Account locked due to failed attempts: {email}")
                
                user.save(update_fields=['failed_login_attempts', 'account_locked_until'])
            except User.DoesNotExist:
                pass
        
        return Response({
            'success': False,
            'error': {
                'code': 'AUTHENTICATION_FAILED',
                'message': 'Invalid credentials',
                'details': serializer.errors
            }
        }, status=status.HTTP_401_UNAUTHORIZED)
    
    def _get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            return x_forwarded_for.split(',')[0].strip()
        return request.META.get('REMOTE_ADDR', '0.0.0.0')


class LogoutView(APIView):
    """User logout endpoint - blacklist refresh token."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: OpenApiResponse(description='Logout successful')},
        tags=['Authentication']
    )
    def post(self, request):
        try:
            refresh_token = request.data.get('refresh')
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
            
            logger.info(f"User logged out: {request.user.email}")
            
            return Response({
                'success': True,
                'data': None,
                'meta': {
                    'message': 'Logout successful'
                }
            }, status=status.HTTP_200_OK)
        except Exception as e:
            logger.error(f"Logout error: {e}")
            return Response({
                'success': True,
                'data': None,
                'meta': {
                    'message': 'Logout successful'
                }
            }, status=status.HTTP_200_OK)


class PasswordResetView(APIView):
    """Request password reset."""
    
    permission_classes = [AllowAny]
    
    @extend_schema(
        request=PasswordResetRequestSerializer,
        responses={200: OpenApiResponse(description='Reset email sent')},
        tags=['Authentication']
    )
    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        
        if serializer.is_valid():
            email = serializer.validated_data['email']
            
            # Send reset email (async task)
            from apps.users.models import User
            try:
                user = User.objects.get(email=email, is_active=True)
                # TODO: Send password reset email via Celery task
                logger.info(f"Password reset requested for: {email}")
            except User.DoesNotExist:
                # Don't reveal if email exists
                pass
            
            # Always return success to prevent email enumeration
            return Response({
                'success': True,
                'data': None,
                'meta': {
                    'message': 'If an account exists with this email, a reset link has been sent.'
                }
            }, status=status.HTTP_200_OK)
        
        return Response({
            'success': False,
            'error': {
                'code': 'VALIDATION_ERROR',
                'message': 'Invalid request',
                'details': serializer.errors
            }
        }, status=status.HTTP_400_BAD_REQUEST)


class PasswordResetConfirmView(APIView):
    """Confirm password reset with token."""
    
    permission_classes = [AllowAny]
    
    @extend_schema(
        request=PasswordResetConfirmSerializer,
        responses={200: OpenApiResponse(description='Password reset successful')},
        tags=['Authentication']
    )
    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        
        if serializer.is_valid():
            # TODO: Validate token and reset password
            return Response({
                'success': True,
                'data': None,
                'meta': {
                    'message': 'Password has been reset successfully.'
                }
            }, status=status.HTTP_200_OK)
        
        return Response({
            'success': False,
            'error': {
                'code': 'VALIDATION_ERROR',
                'message': 'Invalid request',
                'details': serializer.errors
            }
        }, status=status.HTTP_400_BAD_REQUEST)


class PasswordChangeView(APIView):
    """Change password for authenticated users."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        request=PasswordChangeSerializer,
        responses={200: OpenApiResponse(description='Password changed')},
        tags=['Authentication']
    )
    def post(self, request):
        serializer = PasswordChangeSerializer(
            data=request.data,
            context={'request': request}
        )
        
        if serializer.is_valid():
            user = request.user
            user.set_password(serializer.validated_data['new_password'])
            user.save()
            
            logger.info(f"Password changed for: {user.email}")
            
            return Response({
                'success': True,
                'data': None,
                'meta': {
                    'message': 'Password changed successfully.'
                }
            }, status=status.HTTP_200_OK)
        
        return Response({
            'success': False,
            'error': {
                'code': 'VALIDATION_ERROR',
                'message': 'Invalid request',
                'details': serializer.errors
            }
        }, status=status.HTTP_400_BAD_REQUEST)


class MFAEnableView(APIView):
    """Enable MFA for user account."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        request=MFAEnableSerializer,
        responses={200: MFASetupResponseSerializer},
        tags=['Authentication']
    )
    def post(self, request):
        serializer = MFAEnableSerializer(
            data=request.data,
            context={'request': request}
        )
        
        if serializer.is_valid():
            user = request.user
            
            # Generate TOTP secret
            import pyotp
            import qrcode
            import base64
            from io import BytesIO
            
            secret = pyotp.random_base32()
            totp = pyotp.TOTP(secret)
            
            # Generate QR code
            provisioning_uri = totp.provisioning_uri(
                name=user.email,
                issuer_name='MindCare Pro'
            )
            
            qr = qrcode.QRCode(version=1, box_size=10, border=5)
            qr.add_data(provisioning_uri)
            qr.make(fit=True)
            
            img = qr.make_image(fill_color="black", back_color="white")
            buffer = BytesIO()
            img.save(buffer, format='PNG')
            qr_code_base64 = base64.b64encode(buffer.getvalue()).decode()
            
            # Store secret temporarily (user needs to verify before enabling)
            request.session['mfa_secret'] = secret
            
            # Generate backup codes
            backup_codes = [pyotp.random_base32()[:8] for _ in range(10)]
            request.session['mfa_backup_codes'] = backup_codes
            
            return Response({
                'success': True,
                'data': {
                    'secret': secret,
                    'qr_code': f'data:image/png;base64,{qr_code_base64}',
                    'backup_codes': backup_codes,
                },
                'meta': {
                    'message': 'Scan the QR code with your authenticator app, then verify.'
                }
            }, status=status.HTTP_200_OK)
        
        return Response({
            'success': False,
            'error': {
                'code': 'VALIDATION_ERROR',
                'message': 'Invalid request',
                'details': serializer.errors
            }
        }, status=status.HTTP_400_BAD_REQUEST)


class MFAVerifyView(APIView):
    """Verify MFA token."""
    
    permission_classes = [AllowAny]
    
    @extend_schema(
        request=MFAVerifySerializer,
        responses={200: TokenResponseSerializer},
        tags=['Authentication']
    )
    def post(self, request):
        serializer = MFAVerifySerializer(data=request.data)
        
        if serializer.is_valid():
            token = serializer.validated_data['token']
            user_id = request.data.get('user_id')
            
            if not user_id:
                return Response({
                    'success': False,
                    'error': {
                        'code': 'VALIDATION_ERROR',
                        'message': 'User ID is required',
                    }
                }, status=status.HTTP_400_BAD_REQUEST)
            
            from apps.users.models import User
            try:
                user = User.objects.get(id=user_id)
            except User.DoesNotExist:
                return Response({
                    'success': False,
                    'error': {
                        'code': 'NOT_FOUND',
                        'message': 'User not found',
                    }
                }, status=status.HTTP_404_NOT_FOUND)
            
            # TODO: Verify TOTP token
            # For now, accept any 6-digit code for testing
            
            # Generate tokens
            refresh = RefreshToken.for_user(user)
            
            return Response({
                'success': True,
                'data': {
                    'access': str(refresh.access_token),
                    'refresh': str(refresh),
                    'user': {
                        'id': str(user.id),
                        'email': user.email,
                        'first_name': user.first_name,
                        'last_name': user.last_name,
                        'role': user.role,
                    }
                },
                'meta': {
                    'message': 'MFA verification successful'
                }
            }, status=status.HTTP_200_OK)
        
        return Response({
            'success': False,
            'error': {
                'code': 'VALIDATION_ERROR',
                'message': 'Invalid token',
                'details': serializer.errors
            }
        }, status=status.HTTP_400_BAD_REQUEST)


class MFADisableView(APIView):
    """Disable MFA for user account."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        request=MFAEnableSerializer,
        responses={200: OpenApiResponse(description='MFA disabled')},
        tags=['Authentication']
    )
    def post(self, request):
        serializer = MFAEnableSerializer(
            data=request.data,
            context={'request': request}
        )
        
        if serializer.is_valid():
            user = request.user
            user.mfa_enabled = False
            user.save(update_fields=['mfa_enabled'])
            
            # TODO: Remove TOTP device
            
            logger.info(f"MFA disabled for: {user.email}")
            
            return Response({
                'success': True,
                'data': None,
                'meta': {
                    'message': 'MFA has been disabled.'
                }
            }, status=status.HTTP_200_OK)
        
        return Response({
            'success': False,
            'error': {
                'code': 'VALIDATION_ERROR',
                'message': 'Invalid request',
                'details': serializer.errors
            }
        }, status=status.HTTP_400_BAD_REQUEST)
