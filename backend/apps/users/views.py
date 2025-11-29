"""
User Views for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- 完整的用户管理API
- 隐私保护
- 角色特定的功能
"""
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from drf_spectacular.utils import extend_schema, OpenApiResponse

from .models import User, UserProfile, InformedConsent
from .serializers import (
    UserDetailSerializer,
    UserUpdateSerializer,
    UserProfileSerializer,
    UserProfileUpdateSerializer,
    UserSettingsSerializer,
    ConsentSerializer,
    ConsentCreateSerializer,
)


class CurrentUserView(APIView):
    """Get/Update current user."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: UserDetailSerializer},
        tags=['Users']
    )
    def get(self, request):
        """Get current user details."""
        serializer = UserDetailSerializer(request.user)
        return Response({
            'success': True,
            'data': serializer.data
        })
    
    @extend_schema(
        request=UserUpdateSerializer,
        responses={200: UserDetailSerializer},
        tags=['Users']
    )
    def patch(self, request):
        """Update current user."""
        serializer = UserUpdateSerializer(
            request.user,
            data=request.data,
            partial=True
        )
        
        if serializer.is_valid():
            serializer.save()
            return Response({
                'success': True,
                'data': UserDetailSerializer(request.user).data,
                'meta': {'message': 'User updated successfully'}
            })
        
        return Response({
            'success': False,
            'error': {
                'code': 'VALIDATION_ERROR',
                'message': 'Update failed',
                'details': serializer.errors
            }
        }, status=status.HTTP_400_BAD_REQUEST)


class UserProfileView(APIView):
    """Get/Update user profile (patient-specific)."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: UserProfileSerializer},
        tags=['Users']
    )
    def get(self, request):
        """Get user profile."""
        user = request.user
        
        if user.role != User.Role.PATIENT:
            return Response({
                'success': False,
                'error': {
                    'code': 'FORBIDDEN',
                    'message': 'Profile only available for patients'
                }
            }, status=status.HTTP_403_FORBIDDEN)
        
        profile, created = UserProfile.objects.get_or_create(user=user)
        serializer = UserProfileSerializer(profile)
        
        return Response({
            'success': True,
            'data': serializer.data
        })
    
    @extend_schema(
        request=UserProfileUpdateSerializer,
        responses={200: UserProfileSerializer},
        tags=['Users']
    )
    def patch(self, request):
        """Update user profile."""
        user = request.user
        
        if user.role != User.Role.PATIENT:
            return Response({
                'success': False,
                'error': {
                    'code': 'FORBIDDEN',
                    'message': 'Profile only available for patients'
                }
            }, status=status.HTTP_403_FORBIDDEN)
        
        profile, created = UserProfile.objects.get_or_create(user=user)
        serializer = UserProfileUpdateSerializer(
            profile,
            data=request.data,
            partial=True
        )
        
        if serializer.is_valid():
            serializer.save()
            return Response({
                'success': True,
                'data': UserProfileSerializer(profile).data,
                'meta': {'message': 'Profile updated successfully'}
            })
        
        return Response({
            'success': False,
            'error': {
                'code': 'VALIDATION_ERROR',
                'message': 'Update failed',
                'details': serializer.errors
            }
        }, status=status.HTTP_400_BAD_REQUEST)


class UserSettingsView(APIView):
    """Get/Update user settings."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: UserSettingsSerializer},
        tags=['Users']
    )
    def get(self, request):
        """Get user settings."""
        user = request.user
        data = {
            'timezone': user.timezone,
            'language': user.language,
            'data_sharing_consent': user.data_sharing_consent,
            'analytics_consent': user.analytics_consent,
            'marketing_consent': user.marketing_consent,
            'preferences': user.preferences,
        }
        return Response({
            'success': True,
            'data': data
        })
    
    @extend_schema(
        request=UserSettingsSerializer,
        responses={200: UserSettingsSerializer},
        tags=['Users']
    )
    def patch(self, request):
        """Update user settings."""
        serializer = UserSettingsSerializer(data=request.data, partial=True)
        
        if serializer.is_valid():
            user = request.user
            for field, value in serializer.validated_data.items():
                setattr(user, field, value)
            user.save()
            
            return Response({
                'success': True,
                'data': serializer.validated_data,
                'meta': {'message': 'Settings updated successfully'}
            })
        
        return Response({
            'success': False,
            'error': {
                'code': 'VALIDATION_ERROR',
                'message': 'Update failed',
                'details': serializer.errors
            }
        }, status=status.HTTP_400_BAD_REQUEST)


class UserConsentsView(APIView):
    """Get/Create user consents."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: ConsentSerializer(many=True)},
        tags=['Users']
    )
    def get(self, request):
        """Get user consents."""
        consents = InformedConsent.objects.filter(user=request.user)
        serializer = ConsentSerializer(consents, many=True)
        
        return Response({
            'success': True,
            'data': serializer.data
        })
    
    @extend_schema(
        request=ConsentCreateSerializer,
        responses={201: ConsentSerializer},
        tags=['Users']
    )
    def post(self, request):
        """Create new consent record."""
        serializer = ConsentCreateSerializer(
            data=request.data,
            context={'request': request}
        )
        
        if serializer.is_valid():
            consent = serializer.save()
            return Response({
                'success': True,
                'data': ConsentSerializer(consent).data,
                'meta': {'message': 'Consent recorded successfully'}
            }, status=status.HTTP_201_CREATED)
        
        return Response({
            'success': False,
            'error': {
                'code': 'VALIDATION_ERROR',
                'message': 'Failed to record consent',
                'details': serializer.errors
            }
        }, status=status.HTTP_400_BAD_REQUEST)
