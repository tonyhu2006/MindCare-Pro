"""
Notification Views for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- 多渠道通知（推送、邮件、短信、应用内）
- 用户偏好设置
- 定时提醒管理
"""
import logging
from django.utils import timezone
from django.db.models import Count
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from drf_spectacular.utils import extend_schema, OpenApiParameter

from .models import Notification, NotificationPreference, ScheduledReminder, PushToken
from .serializers import (
    NotificationSerializer,
    NotificationPreferenceSerializer, NotificationPreferenceUpdateSerializer,
    ScheduledReminderSerializer, ScheduledReminderCreateSerializer,
    PushTokenSerializer, PushTokenCreateSerializer,
    MarkReadSerializer, UnreadCountSerializer,
)

logger = logging.getLogger(__name__)


class NotificationListView(APIView):
    """Notifications endpoint."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        parameters=[
            OpenApiParameter('unread_only', bool, description='Only unread'),
            OpenApiParameter('type', str, description='Filter by type'),
            OpenApiParameter('limit', int, description='Max results'),
        ],
        responses={200: NotificationSerializer(many=True)},
        tags=['Notifications']
    )
    def get(self, request):
        """Get notifications."""
        notifications = Notification.objects.filter(
            user=request.user
        ).order_by('-created_at')
        
        # Filter unread only
        unread_only = request.query_params.get('unread_only')
        if unread_only == 'true':
            notifications = notifications.filter(is_read=False)
        
        # Filter by type
        notification_type = request.query_params.get('type')
        if notification_type:
            notifications = notifications.filter(notification_type=notification_type)
        
        # Limit
        limit = min(int(request.query_params.get('limit', 50)), 100)
        notifications = notifications[:limit]
        
        serializer = NotificationSerializer(notifications, many=True)
        
        # Get unread count
        unread_count = Notification.objects.filter(
            user=request.user,
            is_read=False
        ).count()
        
        return Response({
            'success': True,
            'data': serializer.data,
            'meta': {
                'unread_count': unread_count
            }
        })


class UnreadCountView(APIView):
    """Get unread notification count."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: UnreadCountSerializer},
        tags=['Notifications']
    )
    def get(self, request):
        """Get unread count by type."""
        counts = Notification.objects.filter(
            user=request.user,
            is_read=False
        ).values('notification_type').annotate(count=Count('id'))
        
        by_type = {c['notification_type']: c['count'] for c in counts}
        total = sum(by_type.values())
        
        return Response({
            'success': True,
            'data': {
                'total': total,
                'by_type': by_type
            }
        })


class MarkReadView(APIView):
    """Mark notifications as read."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        request=MarkReadSerializer,
        tags=['Notifications']
    )
    def post(self, request):
        """Mark notifications as read."""
        serializer = MarkReadSerializer(data=request.data)
        
        if serializer.is_valid():
            user = request.user
            now = timezone.now()
            
            if serializer.validated_data.get('mark_all'):
                count = Notification.objects.filter(
                    user=user,
                    is_read=False
                ).update(is_read=True, read_at=now)
            else:
                notification_ids = serializer.validated_data.get('notification_ids', [])
                count = Notification.objects.filter(
                    user=user,
                    id__in=notification_ids,
                    is_read=False
                ).update(is_read=True, read_at=now)
            
            return Response({
                'success': True,
                'data': {'marked_count': count},
                'meta': {'message': f'{count} notifications marked as read'}
            })
        
        return Response({
            'success': False,
            'error': {'code': 'VALIDATION_ERROR', 'details': serializer.errors}
        }, status=status.HTTP_400_BAD_REQUEST)


class NotificationSettingsView(APIView):
    """Notification preferences endpoint."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: NotificationPreferenceSerializer(many=True)},
        tags=['Notifications']
    )
    def get(self, request):
        """Get notification preferences."""
        preferences = NotificationPreference.objects.filter(user=request.user)
        
        if not preferences.exists():
            default_types = [
                'assessment_reminder', 'daily_checkin', 'exercise_reminder',
                'crisis_alert', 'message', 'collaboration', 'achievement'
            ]
            for pref_type in default_types:
                NotificationPreference.objects.create(
                    user=request.user,
                    notification_type=pref_type
                )
            preferences = NotificationPreference.objects.filter(user=request.user)
        
        serializer = NotificationPreferenceSerializer(preferences, many=True)
        return Response({
            'success': True,
            'data': serializer.data
        })
    
    @extend_schema(
        request=NotificationPreferenceUpdateSerializer,
        responses={200: NotificationPreferenceSerializer},
        tags=['Notifications']
    )
    def patch(self, request):
        """Update notification preference."""
        notification_type = request.data.get('notification_type')
        
        if not notification_type:
            return Response({
                'success': False,
                'error': {'code': 'VALIDATION_ERROR', 'message': 'notification_type required'}
            }, status=status.HTTP_400_BAD_REQUEST)
        
        preference, created = NotificationPreference.objects.get_or_create(
            user=request.user,
            notification_type=notification_type
        )
        
        serializer = NotificationPreferenceUpdateSerializer(
            preference,
            data=request.data,
            partial=True
        )
        
        if serializer.is_valid():
            serializer.save()
            return Response({
                'success': True,
                'data': NotificationPreferenceSerializer(preference).data,
                'meta': {'message': 'Preference updated'}
            })
        
        return Response({
            'success': False,
            'error': {'code': 'VALIDATION_ERROR', 'details': serializer.errors}
        }, status=status.HTTP_400_BAD_REQUEST)


class ReminderView(APIView):
    """Scheduled reminders endpoint."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: ScheduledReminderSerializer(many=True)},
        tags=['Notifications']
    )
    def get(self, request):
        """Get scheduled reminders."""
        reminders = ScheduledReminder.objects.filter(
            user=request.user
        ).order_by('scheduled_time')
        
        serializer = ScheduledReminderSerializer(reminders, many=True)
        return Response({
            'success': True,
            'data': serializer.data
        })
    
    @extend_schema(
        request=ScheduledReminderCreateSerializer,
        responses={201: ScheduledReminderSerializer},
        tags=['Notifications']
    )
    def post(self, request):
        """Create scheduled reminder."""
        serializer = ScheduledReminderCreateSerializer(
            data=request.data,
            context={'request': request}
        )
        
        if serializer.is_valid():
            reminder = serializer.save()
            return Response({
                'success': True,
                'data': ScheduledReminderSerializer(reminder).data,
                'meta': {'message': 'Reminder created'}
            }, status=status.HTTP_201_CREATED)
        
        return Response({
            'success': False,
            'error': {'code': 'VALIDATION_ERROR', 'details': serializer.errors}
        }, status=status.HTTP_400_BAD_REQUEST)


class ReminderDetailView(APIView):
    """Single reminder management."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        request=ScheduledReminderCreateSerializer,
        responses={200: ScheduledReminderSerializer},
        tags=['Notifications']
    )
    def patch(self, request, pk):
        """Update reminder."""
        try:
            reminder = ScheduledReminder.objects.get(id=pk, user=request.user)
        except ScheduledReminder.DoesNotExist:
            return Response({
                'success': False,
                'error': {'code': 'NOT_FOUND', 'message': 'Reminder not found'}
            }, status=status.HTTP_404_NOT_FOUND)
        
        serializer = ScheduledReminderCreateSerializer(
            reminder,
            data=request.data,
            partial=True,
            context={'request': request}
        )
        
        if serializer.is_valid():
            serializer.save()
            return Response({
                'success': True,
                'data': ScheduledReminderSerializer(reminder).data,
                'meta': {'message': 'Reminder updated'}
            })
        
        return Response({
            'success': False,
            'error': {'code': 'VALIDATION_ERROR', 'details': serializer.errors}
        }, status=status.HTTP_400_BAD_REQUEST)
    
    @extend_schema(tags=['Notifications'])
    def delete(self, request, pk):
        """Delete reminder."""
        try:
            reminder = ScheduledReminder.objects.get(id=pk, user=request.user)
        except ScheduledReminder.DoesNotExist:
            return Response({
                'success': False,
                'error': {'code': 'NOT_FOUND', 'message': 'Reminder not found'}
            }, status=status.HTTP_404_NOT_FOUND)
        
        reminder.delete()
        
        return Response({
            'success': True,
            'data': None,
            'meta': {'message': 'Reminder deleted'}
        })


class PushTokenView(APIView):
    """Push token management."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: PushTokenSerializer(many=True)},
        tags=['Notifications']
    )
    def get(self, request):
        """Get registered push tokens."""
        tokens = PushToken.objects.filter(
            user=request.user,
            is_active=True
        )
        serializer = PushTokenSerializer(tokens, many=True)
        return Response({
            'success': True,
            'data': serializer.data
        })
    
    @extend_schema(
        request=PushTokenCreateSerializer,
        responses={201: PushTokenSerializer},
        tags=['Notifications']
    )
    def post(self, request):
        """Register push token."""
        serializer = PushTokenCreateSerializer(data=request.data)
        
        if serializer.is_valid():
            token_value = serializer.validated_data['token']
            device_type = serializer.validated_data['device_type']
            device_name = serializer.validated_data.get('device_name', '')
            
            token, created = PushToken.objects.update_or_create(
                user=request.user,
                token=token_value,
                defaults={
                    'device_type': device_type,
                    'device_name': device_name,
                    'is_active': True,
                    'last_used_at': timezone.now()
                }
            )
            
            return Response({
                'success': True,
                'data': PushTokenSerializer(token).data,
                'meta': {'message': 'Push token registered'}
            }, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)
        
        return Response({
            'success': False,
            'error': {'code': 'VALIDATION_ERROR', 'details': serializer.errors}
        }, status=status.HTTP_400_BAD_REQUEST)
    
    @extend_schema(tags=['Notifications'])
    def delete(self, request):
        """Unregister push token."""
        token_value = request.data.get('token')
        
        if not token_value:
            return Response({
                'success': False,
                'error': {'code': 'VALIDATION_ERROR', 'message': 'token required'}
            }, status=status.HTTP_400_BAD_REQUEST)
        
        PushToken.objects.filter(
            user=request.user,
            token=token_value
        ).update(is_active=False)
        
        return Response({
            'success': True,
            'data': None,
            'meta': {'message': 'Push token unregistered'}
        })
