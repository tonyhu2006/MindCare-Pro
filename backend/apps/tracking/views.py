"""
Tracking Views for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- 多维度症状追踪
- 时序数据优化
- 趋势分析
"""
import logging
from datetime import timedelta
from django.utils import timezone
from django.db.models import Avg, Count
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from drf_spectacular.utils import extend_schema, OpenApiParameter

from .models import MoodRecord, SleepRecord, PhysicalSymptomRecord, ActivityRecord, DailyCheckIn
from .serializers import (
    MoodRecordSerializer, MoodRecordCreateSerializer,
    SleepRecordSerializer, SleepRecordCreateSerializer,
    PhysicalSymptomSerializer, PhysicalSymptomCreateSerializer,
    ActivityRecordSerializer, ActivityRecordCreateSerializer,
    DailyCheckInSerializer, DailyCheckInCreateSerializer,
)

logger = logging.getLogger(__name__)


class MoodRecordView(APIView):
    """Mood tracking endpoint."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        parameters=[
            OpenApiParameter('days', int, description='Number of days'),
            OpenApiParameter('limit', int, description='Max records'),
        ],
        responses={200: MoodRecordSerializer(many=True)},
        tags=['Tracking']
    )
    def get(self, request):
        """Get mood records."""
        days = int(request.query_params.get('days', 30))
        limit = min(int(request.query_params.get('limit', 100)), 500)
        
        start_date = timezone.now() - timedelta(days=days)
        records = MoodRecord.objects.filter(
            user=request.user,
            recorded_at__gte=start_date
        ).order_by('-recorded_at')[:limit]
        
        serializer = MoodRecordSerializer(records, many=True)
        return Response({
            'success': True,
            'data': serializer.data
        })
    
    @extend_schema(
        request=MoodRecordCreateSerializer,
        responses={201: MoodRecordSerializer},
        tags=['Tracking']
    )
    def post(self, request):
        """Create mood record."""
        serializer = MoodRecordCreateSerializer(
            data=request.data,
            context={'request': request}
        )
        
        if serializer.is_valid():
            record = serializer.save()
            
            # Check for crisis keywords in notes
            notes = request.data.get('notes', '')
            if notes:
                from apps.crisis.tasks import check_crisis_keywords
                check_crisis_keywords.delay(
                    notes, str(request.user.id), 'mood_record', str(record.id)
                )
            
            return Response({
                'success': True,
                'data': MoodRecordSerializer(record).data,
                'meta': {'message': 'Mood recorded successfully'}
            }, status=status.HTTP_201_CREATED)
        
        return Response({
            'success': False,
            'error': {
                'code': 'VALIDATION_ERROR',
                'details': serializer.errors
            }
        }, status=status.HTTP_400_BAD_REQUEST)


class SleepRecordView(APIView):
    """Sleep tracking endpoint."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        parameters=[OpenApiParameter('days', int, description='Number of days')],
        responses={200: SleepRecordSerializer(many=True)},
        tags=['Tracking']
    )
    def get(self, request):
        """Get sleep records."""
        days = int(request.query_params.get('days', 30))
        start_date = timezone.now().date() - timedelta(days=days)
        
        records = SleepRecord.objects.filter(
            user=request.user,
            sleep_date__gte=start_date
        ).order_by('-sleep_date')
        
        serializer = SleepRecordSerializer(records, many=True)
        return Response({
            'success': True,
            'data': serializer.data
        })
    
    @extend_schema(
        request=SleepRecordCreateSerializer,
        responses={201: SleepRecordSerializer},
        tags=['Tracking']
    )
    def post(self, request):
        """Create sleep record."""
        serializer = SleepRecordCreateSerializer(
            data=request.data,
            context={'request': request}
        )
        
        if serializer.is_valid():
            record = serializer.save()
            return Response({
                'success': True,
                'data': SleepRecordSerializer(record).data,
                'meta': {'message': 'Sleep recorded successfully'}
            }, status=status.HTTP_201_CREATED)
        
        return Response({
            'success': False,
            'error': {
                'code': 'VALIDATION_ERROR',
                'details': serializer.errors
            }
        }, status=status.HTTP_400_BAD_REQUEST)


class PhysicalSymptomView(APIView):
    """Physical symptom tracking endpoint."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: PhysicalSymptomSerializer(many=True)},
        tags=['Tracking']
    )
    def get(self, request):
        """Get physical symptom records."""
        days = int(request.query_params.get('days', 30))
        start_date = timezone.now() - timedelta(days=days)
        
        records = PhysicalSymptomRecord.objects.filter(
            user=request.user,
            recorded_at__gte=start_date
        ).order_by('-recorded_at')
        
        serializer = PhysicalSymptomSerializer(records, many=True)
        return Response({
            'success': True,
            'data': serializer.data
        })
    
    @extend_schema(
        request=PhysicalSymptomCreateSerializer,
        responses={201: PhysicalSymptomSerializer},
        tags=['Tracking']
    )
    def post(self, request):
        """Create physical symptom record."""
        serializer = PhysicalSymptomCreateSerializer(
            data=request.data,
            context={'request': request}
        )
        
        if serializer.is_valid():
            record = serializer.save()
            return Response({
                'success': True,
                'data': PhysicalSymptomSerializer(record).data,
                'meta': {'message': 'Symptom recorded successfully'}
            }, status=status.HTTP_201_CREATED)
        
        return Response({
            'success': False,
            'error': {
                'code': 'VALIDATION_ERROR',
                'details': serializer.errors
            }
        }, status=status.HTTP_400_BAD_REQUEST)


class ActivityRecordView(APIView):
    """Activity tracking endpoint."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: ActivityRecordSerializer(many=True)},
        tags=['Tracking']
    )
    def get(self, request):
        """Get activity records."""
        days = int(request.query_params.get('days', 30))
        start_date = timezone.now().date() - timedelta(days=days)
        
        records = ActivityRecord.objects.filter(
            user=request.user,
            activity_date__gte=start_date
        ).order_by('-activity_date', '-activity_time')
        
        serializer = ActivityRecordSerializer(records, many=True)
        return Response({
            'success': True,
            'data': serializer.data
        })
    
    @extend_schema(
        request=ActivityRecordCreateSerializer,
        responses={201: ActivityRecordSerializer},
        tags=['Tracking']
    )
    def post(self, request):
        """Create activity record."""
        serializer = ActivityRecordCreateSerializer(
            data=request.data,
            context={'request': request}
        )
        
        if serializer.is_valid():
            record = serializer.save()
            return Response({
                'success': True,
                'data': ActivityRecordSerializer(record).data,
                'meta': {'message': 'Activity recorded successfully'}
            }, status=status.HTTP_201_CREATED)
        
        return Response({
            'success': False,
            'error': {
                'code': 'VALIDATION_ERROR',
                'details': serializer.errors
            }
        }, status=status.HTTP_400_BAD_REQUEST)


class DailyCheckInView(APIView):
    """Daily check-in endpoint."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: DailyCheckInSerializer(many=True)},
        tags=['Tracking']
    )
    def get(self, request):
        """Get daily check-ins."""
        days = int(request.query_params.get('days', 30))
        start_date = timezone.now().date() - timedelta(days=days)
        
        records = DailyCheckIn.objects.filter(
            user=request.user,
            check_in_date__gte=start_date
        ).order_by('-check_in_date')
        
        serializer = DailyCheckInSerializer(records, many=True)
        return Response({
            'success': True,
            'data': serializer.data
        })
    
    @extend_schema(
        request=DailyCheckInCreateSerializer,
        responses={201: DailyCheckInSerializer},
        tags=['Tracking']
    )
    def post(self, request):
        """Create daily check-in."""
        serializer = DailyCheckInCreateSerializer(
            data=request.data,
            context={'request': request}
        )
        
        if serializer.is_valid():
            record = serializer.save()
            return Response({
                'success': True,
                'data': DailyCheckInSerializer(record).data,
                'meta': {
                    'message': 'Check-in recorded successfully',
                    'wellness_score': record.wellness_score
                }
            }, status=status.HTTP_201_CREATED)
        
        return Response({
            'success': False,
            'error': {
                'code': 'VALIDATION_ERROR',
                'details': serializer.errors
            }
        }, status=status.HTTP_400_BAD_REQUEST)


class TrackingHistoryView(APIView):
    """Combined tracking history."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        parameters=[
            OpenApiParameter('date', str, description='Specific date (YYYY-MM-DD)'),
            OpenApiParameter('days', int, description='Number of days'),
        ],
        tags=['Tracking']
    )
    def get(self, request):
        """Get combined tracking history."""
        date_str = request.query_params.get('date')
        days = int(request.query_params.get('days', 7))
        
        if date_str:
            from datetime import datetime
            target_date = datetime.strptime(date_str, '%Y-%m-%d').date()
            start_date = target_date
            end_date = target_date
        else:
            end_date = timezone.now().date()
            start_date = end_date - timedelta(days=days)
        
        user = request.user
        
        # Get all records
        mood_records = MoodRecord.objects.filter(
            user=user,
            recorded_at__date__gte=start_date,
            recorded_at__date__lte=end_date
        )
        
        sleep_records = SleepRecord.objects.filter(
            user=user,
            sleep_date__gte=start_date,
            sleep_date__lte=end_date
        )
        
        checkins = DailyCheckIn.objects.filter(
            user=user,
            check_in_date__gte=start_date,
            check_in_date__lte=end_date
        )
        
        # Build response
        data = {
            'mood_records': MoodRecordSerializer(mood_records, many=True).data,
            'sleep_records': SleepRecordSerializer(sleep_records, many=True).data,
            'daily_checkins': DailyCheckInSerializer(checkins, many=True).data,
        }
        
        return Response({
            'success': True,
            'data': data,
            'meta': {
                'start_date': start_date.isoformat(),
                'end_date': end_date.isoformat()
            }
        })


class TrackingAnalyticsView(APIView):
    """Tracking analytics and insights."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        parameters=[OpenApiParameter('days', int, description='Analysis period')],
        tags=['Tracking']
    )
    def get(self, request):
        """Get tracking analytics."""
        days = int(request.query_params.get('days', 30))
        start_date = timezone.now() - timedelta(days=days)
        user = request.user
        
        # Mood analytics
        mood_data = MoodRecord.objects.filter(
            user=user,
            recorded_at__gte=start_date
        ).values('mood_type').annotate(
            count=Count('id'),
            avg_intensity=Avg('intensity')
        )
        
        mood_summary = {
            'total_records': sum(m['count'] for m in mood_data),
            'by_type': list(mood_data),
            'average_intensity': MoodRecord.objects.filter(
                user=user,
                recorded_at__gte=start_date
            ).aggregate(avg=Avg('intensity'))['avg']
        }
        
        # Sleep analytics
        sleep_data = SleepRecord.objects.filter(
            user=user,
            sleep_date__gte=start_date.date()
        ).aggregate(
            avg_quality=Avg('quality_score'),
            avg_duration=Avg('total_sleep_minutes'),
            total_records=Count('id')
        )
        
        # Daily check-in analytics
        checkin_data = DailyCheckIn.objects.filter(
            user=user,
            check_in_date__gte=start_date.date()
        ).aggregate(
            avg_mood=Avg('overall_mood'),
            avg_anxiety=Avg('anxiety_level'),
            avg_depression=Avg('depression_level'),
            avg_energy=Avg('energy_level'),
            total_records=Count('id')
        )
        
        # Wellness trend
        wellness_trend = []
        checkins = DailyCheckIn.objects.filter(
            user=user,
            check_in_date__gte=start_date.date()
        ).order_by('check_in_date')
        
        for checkin in checkins:
            wellness_trend.append({
                'date': checkin.check_in_date.isoformat(),
                'wellness_score': checkin.wellness_score
            })
        
        return Response({
            'success': True,
            'data': {
                'period_days': days,
                'mood_summary': mood_summary,
                'sleep_summary': sleep_data,
                'checkin_summary': checkin_data,
                'wellness_trend': wellness_trend
            }
        })
