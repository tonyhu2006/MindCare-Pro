"""
Intervention Views for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- 可插拔的治疗模块（CBT/DBT/ACT）
- 灵活的练习系统
- 进度追踪和效果评估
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

from .models import (
    TherapyModule, Exercise, ExerciseSession,
    ThoughtRecord, MeditationSession, UserExerciseProgress
)
from .serializers import (
    TherapyModuleSerializer, TherapyModuleDetailSerializer,
    ExerciseSerializer, ExerciseDetailSerializer,
    ExerciseSessionSerializer, ExerciseSessionCreateSerializer,
    ExerciseSessionCompleteSerializer,
    ThoughtRecordSerializer, ThoughtRecordCreateSerializer,
    MeditationSessionSerializer, MeditationSessionCreateSerializer,
    UserExerciseProgressSerializer,
)

logger = logging.getLogger(__name__)


class InterventionListView(APIView):
    """Overview of available interventions."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(tags=['Interventions'])
    def get(self, request):
        """Get intervention overview."""
        user = request.user
        
        # Get modules
        modules = TherapyModule.objects.filter(is_active=True)
        
        # Get user's recent activity
        recent_sessions = ExerciseSession.objects.filter(
            user=user,
            created_at__gte=timezone.now() - timedelta(days=7)
        ).count()
        
        # Get recommended exercises
        recommended = Exercise.objects.filter(
            is_active=True,
            difficulty_level__lte=2
        ).order_by('?')[:5]
        
        return Response({
            'success': True,
            'data': {
                'modules': TherapyModuleSerializer(modules, many=True).data,
                'recommended_exercises': ExerciseSerializer(recommended, many=True).data,
                'recent_activity': {
                    'sessions_this_week': recent_sessions
                }
            }
        })


class TherapyModuleListView(APIView):
    """List therapy modules."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: TherapyModuleSerializer(many=True)},
        tags=['Interventions']
    )
    def get(self, request):
        """Get all therapy modules."""
        modules = TherapyModule.objects.filter(is_active=True)
        
        # Filter by type
        module_type = request.query_params.get('type')
        if module_type:
            modules = modules.filter(module_type=module_type)
        
        serializer = TherapyModuleSerializer(modules, many=True)
        return Response({
            'success': True,
            'data': serializer.data
        })


class TherapyModuleDetailView(APIView):
    """Get therapy module details."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: TherapyModuleDetailSerializer},
        tags=['Interventions']
    )
    def get(self, request, pk):
        """Get module with exercises."""
        try:
            module = TherapyModule.objects.get(id=pk, is_active=True)
        except TherapyModule.DoesNotExist:
            return Response({
                'success': False,
                'error': {'code': 'NOT_FOUND', 'message': 'Module not found'}
            }, status=status.HTTP_404_NOT_FOUND)
        
        serializer = TherapyModuleDetailSerializer(module)
        return Response({
            'success': True,
            'data': serializer.data
        })


class ExerciseListView(APIView):
    """List exercises."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        parameters=[
            OpenApiParameter('module', str, description='Filter by module ID'),
            OpenApiParameter('type', str, description='Filter by exercise type'),
        ],
        responses={200: ExerciseSerializer(many=True)},
        tags=['Interventions']
    )
    def get(self, request):
        """Get exercises."""
        exercises = Exercise.objects.filter(is_active=True)
        
        # Filter by module
        module_id = request.query_params.get('module')
        if module_id:
            exercises = exercises.filter(module_id=module_id)
        
        # Filter by type
        exercise_type = request.query_params.get('type')
        if exercise_type:
            exercises = exercises.filter(exercise_type=exercise_type)
        
        exercises = exercises.order_by('module', 'order')
        serializer = ExerciseSerializer(exercises, many=True)
        
        return Response({
            'success': True,
            'data': serializer.data
        })


class ExerciseDetailView(APIView):
    """Get exercise details."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: ExerciseDetailSerializer},
        tags=['Interventions']
    )
    def get(self, request, pk):
        """Get exercise with content."""
        try:
            exercise = Exercise.objects.get(id=pk, is_active=True)
        except Exercise.DoesNotExist:
            return Response({
                'success': False,
                'error': {'code': 'NOT_FOUND', 'message': 'Exercise not found'}
            }, status=status.HTTP_404_NOT_FOUND)
        
        serializer = ExerciseDetailSerializer(exercise)
        
        # Get user's progress
        progress = UserExerciseProgress.objects.filter(
            user=request.user,
            exercise=exercise
        ).first()
        
        data = serializer.data
        if progress:
            data['user_progress'] = UserExerciseProgressSerializer(progress).data
        
        return Response({
            'success': True,
            'data': data
        })


class ExerciseStartView(APIView):
    """Start an exercise session."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        request=ExerciseSessionCreateSerializer,
        responses={201: ExerciseSessionSerializer},
        tags=['Interventions']
    )
    def post(self, request, pk):
        """Start exercise session."""
        try:
            exercise = Exercise.objects.get(id=pk, is_active=True)
        except Exercise.DoesNotExist:
            return Response({
                'success': False,
                'error': {'code': 'NOT_FOUND', 'message': 'Exercise not found'}
            }, status=status.HTTP_404_NOT_FOUND)
        
        data = request.data.copy()
        data['exercise'] = pk
        
        serializer = ExerciseSessionCreateSerializer(
            data=data,
            context={'request': request}
        )
        
        if serializer.is_valid():
            session = serializer.save()
            return Response({
                'success': True,
                'data': ExerciseSessionSerializer(session).data,
                'meta': {'message': 'Exercise session started'}
            }, status=status.HTTP_201_CREATED)
        
        return Response({
            'success': False,
            'error': {
                'code': 'VALIDATION_ERROR',
                'details': serializer.errors
            }
        }, status=status.HTTP_400_BAD_REQUEST)


class ExerciseCompleteView(APIView):
    """Complete an exercise session."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        request=ExerciseSessionCompleteSerializer,
        responses={200: ExerciseSessionSerializer},
        tags=['Interventions']
    )
    def post(self, request, pk):
        """Complete exercise session."""
        try:
            session = ExerciseSession.objects.get(
                id=pk,
                user=request.user,
                status='in_progress'
            )
        except ExerciseSession.DoesNotExist:
            return Response({
                'success': False,
                'error': {'code': 'NOT_FOUND', 'message': 'Session not found'}
            }, status=status.HTTP_404_NOT_FOUND)
        
        serializer = ExerciseSessionCompleteSerializer(data=request.data)
        
        if serializer.is_valid():
            # Update session
            session.status = 'completed'
            session.completed_at = timezone.now()
            session.duration_seconds = int(
                (session.completed_at - session.started_at).total_seconds()
            )
            session.mood_after = serializer.validated_data['mood_after']
            session.effectiveness_rating = serializer.validated_data['effectiveness_rating']
            session.notes = serializer.validated_data.get('notes', '')
            session.responses = serializer.validated_data.get('responses', {})
            session.save()
            
            # Update user progress
            progress, created = UserExerciseProgress.objects.get_or_create(
                user=request.user,
                exercise=session.exercise
            )
            progress.times_completed += 1
            progress.total_time_seconds += session.duration_seconds
            progress.last_completed_at = session.completed_at
            
            # Update average effectiveness
            avg_effectiveness = ExerciseSession.objects.filter(
                user=request.user,
                exercise=session.exercise,
                status='completed'
            ).aggregate(avg=Avg('effectiveness_rating'))['avg']
            progress.average_effectiveness = avg_effectiveness
            progress.save()
            
            logger.info(f"Exercise completed: {request.user.email} - {session.exercise.title}")
            
            return Response({
                'success': True,
                'data': ExerciseSessionSerializer(session).data,
                'meta': {
                    'message': 'Exercise completed successfully',
                    'mood_change': session.mood_after - session.mood_before
                }
            })
        
        return Response({
            'success': False,
            'error': {
                'code': 'VALIDATION_ERROR',
                'details': serializer.errors
            }
        }, status=status.HTTP_400_BAD_REQUEST)


class ThoughtRecordView(APIView):
    """Thought record (CBT) endpoint."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: ThoughtRecordSerializer(many=True)},
        tags=['Interventions']
    )
    def get(self, request):
        """Get thought records."""
        days = int(request.query_params.get('days', 30))
        start_date = timezone.now() - timedelta(days=days)
        
        records = ThoughtRecord.objects.filter(
            user=request.user,
            recorded_at__gte=start_date
        ).order_by('-recorded_at')
        
        serializer = ThoughtRecordSerializer(records, many=True)
        return Response({
            'success': True,
            'data': serializer.data
        })
    
    @extend_schema(
        request=ThoughtRecordCreateSerializer,
        responses={201: ThoughtRecordSerializer},
        tags=['Interventions']
    )
    def post(self, request):
        """Create thought record."""
        serializer = ThoughtRecordCreateSerializer(
            data=request.data,
            context={'request': request}
        )
        
        if serializer.is_valid():
            record = serializer.save()
            
            # Check for crisis keywords
            content = f"{record.automatic_thought} {record.situation}"
            from apps.crisis.tasks import check_crisis_keywords
            check_crisis_keywords.delay(
                content, str(request.user.id), 'thought_record', str(record.id)
            )
            
            return Response({
                'success': True,
                'data': ThoughtRecordSerializer(record).data,
                'meta': {'message': 'Thought record created'}
            }, status=status.HTTP_201_CREATED)
        
        return Response({
            'success': False,
            'error': {
                'code': 'VALIDATION_ERROR',
                'details': serializer.errors
            }
        }, status=status.HTTP_400_BAD_REQUEST)


class MeditationSessionView(APIView):
    """Meditation session endpoint."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: MeditationSessionSerializer(many=True)},
        tags=['Interventions']
    )
    def get(self, request):
        """Get meditation sessions."""
        days = int(request.query_params.get('days', 30))
        start_date = timezone.now() - timedelta(days=days)
        
        sessions = MeditationSession.objects.filter(
            user=request.user,
            started_at__gte=start_date
        ).order_by('-started_at')
        
        serializer = MeditationSessionSerializer(sessions, many=True)
        
        # Calculate stats
        total_minutes = sum(s.duration_seconds for s in sessions) // 60
        completed_count = sessions.filter(completed=True).count()
        
        return Response({
            'success': True,
            'data': serializer.data,
            'meta': {
                'total_minutes': total_minutes,
                'completed_sessions': completed_count
            }
        })
    
    @extend_schema(
        request=MeditationSessionCreateSerializer,
        responses={201: MeditationSessionSerializer},
        tags=['Interventions']
    )
    def post(self, request):
        """Create meditation session."""
        serializer = MeditationSessionCreateSerializer(
            data=request.data,
            context={'request': request}
        )
        
        if serializer.is_valid():
            session = serializer.save()
            return Response({
                'success': True,
                'data': MeditationSessionSerializer(session).data,
                'meta': {'message': 'Meditation session recorded'}
            }, status=status.HTTP_201_CREATED)
        
        return Response({
            'success': False,
            'error': {
                'code': 'VALIDATION_ERROR',
                'details': serializer.errors
            }
        }, status=status.HTTP_400_BAD_REQUEST)


class InterventionHistoryView(APIView):
    """Combined intervention history."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(tags=['Interventions'])
    def get(self, request):
        """Get all intervention history."""
        days = int(request.query_params.get('days', 30))
        start_date = timezone.now() - timedelta(days=days)
        user = request.user
        
        # Get all records
        exercise_sessions = ExerciseSession.objects.filter(
            user=user,
            created_at__gte=start_date
        ).select_related('exercise').order_by('-created_at')
        
        thought_records = ThoughtRecord.objects.filter(
            user=user,
            recorded_at__gte=start_date
        ).order_by('-recorded_at')
        
        meditation_sessions = MeditationSession.objects.filter(
            user=user,
            started_at__gte=start_date
        ).order_by('-started_at')
        
        return Response({
            'success': True,
            'data': {
                'exercise_sessions': ExerciseSessionSerializer(
                    exercise_sessions, many=True
                ).data,
                'thought_records': ThoughtRecordSerializer(
                    thought_records, many=True
                ).data,
                'meditation_sessions': MeditationSessionSerializer(
                    meditation_sessions, many=True
                ).data,
            },
            'meta': {
                'period_days': days,
                'total_activities': (
                    exercise_sessions.count() +
                    thought_records.count() +
                    meditation_sessions.count()
                )
            }
        })
