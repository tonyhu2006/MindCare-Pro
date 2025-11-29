"""
Journal Views for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- 端到端加密日记
- 引导式日记提示
- 连续记录追踪和游戏化
"""
import logging
from datetime import timedelta
from django.utils import timezone
from django.db.models import Count, Sum
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from drf_spectacular.utils import extend_schema, OpenApiParameter

from .models import JournalEntry, JournalPrompt, GratitudeEntry, JournalStreak
from .serializers import (
    JournalEntrySerializer, JournalEntryCreateSerializer, JournalEntryUpdateSerializer,
    JournalPromptSerializer,
    GratitudeEntrySerializer, GratitudeEntryCreateSerializer,
    JournalStreakSerializer, JournalStatsSerializer,
)

logger = logging.getLogger(__name__)


class JournalEntryListView(APIView):
    """Journal entries endpoint."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        parameters=[
            OpenApiParameter('days', int, description='Number of days'),
            OpenApiParameter('tag', str, description='Filter by tag'),
            OpenApiParameter('mood', str, description='Filter by mood'),
        ],
        responses={200: JournalEntrySerializer(many=True)},
        tags=['Journal']
    )
    def get(self, request):
        """Get journal entries."""
        entries = JournalEntry.objects.filter(
            user=request.user,
            is_deleted=False
        ).order_by('-entry_date', '-created_at')
        
        # Filter by days
        days = request.query_params.get('days')
        if days:
            start_date = timezone.now().date() - timedelta(days=int(days))
            entries = entries.filter(entry_date__gte=start_date)
        
        # Filter by tag
        tag = request.query_params.get('tag')
        if tag:
            entries = entries.filter(tags__contains=[tag])
        
        # Filter by mood
        mood = request.query_params.get('mood')
        if mood:
            entries = entries.filter(mood=mood)
        
        # Filter favorites
        favorites_only = request.query_params.get('favorites')
        if favorites_only == 'true':
            entries = entries.filter(is_favorite=True)
        
        # Pagination
        limit = min(int(request.query_params.get('limit', 50)), 100)
        offset = int(request.query_params.get('offset', 0))
        
        total = entries.count()
        entries = entries[offset:offset + limit]
        
        serializer = JournalEntrySerializer(entries, many=True)
        
        return Response({
            'success': True,
            'data': serializer.data,
            'pagination': {
                'total': total,
                'limit': limit,
                'offset': offset
            }
        })
    
    @extend_schema(
        request=JournalEntryCreateSerializer,
        responses={201: JournalEntrySerializer},
        tags=['Journal']
    )
    def post(self, request):
        """Create journal entry."""
        serializer = JournalEntryCreateSerializer(
            data=request.data,
            context={'request': request}
        )
        
        if serializer.is_valid():
            entry = serializer.save()
            
            # Update streak
            self._update_streak(request.user)
            
            # Check for crisis keywords
            content = f"{entry.title or ''} {entry.content or ''}"
            if content.strip():
                from apps.crisis.tasks import check_crisis_keywords
                check_crisis_keywords.delay(
                    content, str(request.user.id), 'journal_entry', str(entry.id)
                )
            
            logger.info(f"Journal entry created: {request.user.email}")
            
            return Response({
                'success': True,
                'data': JournalEntrySerializer(entry).data,
                'meta': {'message': 'Journal entry created'}
            }, status=status.HTTP_201_CREATED)
        
        return Response({
            'success': False,
            'error': {
                'code': 'VALIDATION_ERROR',
                'details': serializer.errors
            }
        }, status=status.HTTP_400_BAD_REQUEST)
    
    def _update_streak(self, user):
        """Update user's journal streak."""
        streak, created = JournalStreak.objects.get_or_create(user=user)
        today = timezone.now().date()
        
        if streak.last_entry_date:
            days_diff = (today - streak.last_entry_date).days
            
            if days_diff == 0:
                # Same day, no streak update needed
                pass
            elif days_diff == 1:
                # Consecutive day
                streak.current_streak += 1
            else:
                # Streak broken
                streak.current_streak = 1
                streak.streak_start_date = today
        else:
            # First entry
            streak.current_streak = 1
            streak.streak_start_date = today
        
        streak.last_entry_date = today
        streak.total_entries += 1
        
        if streak.current_streak > streak.longest_streak:
            streak.longest_streak = streak.current_streak
        
        streak.save()


class JournalEntryDetailView(APIView):
    """Single journal entry endpoint."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: JournalEntrySerializer},
        tags=['Journal']
    )
    def get(self, request, pk):
        """Get journal entry."""
        try:
            entry = JournalEntry.objects.get(
                id=pk,
                user=request.user,
                is_deleted=False
            )
        except JournalEntry.DoesNotExist:
            return Response({
                'success': False,
                'error': {'code': 'NOT_FOUND', 'message': 'Entry not found'}
            }, status=status.HTTP_404_NOT_FOUND)
        
        serializer = JournalEntrySerializer(entry)
        return Response({
            'success': True,
            'data': serializer.data
        })
    
    @extend_schema(
        request=JournalEntryUpdateSerializer,
        responses={200: JournalEntrySerializer},
        tags=['Journal']
    )
    def patch(self, request, pk):
        """Update journal entry."""
        try:
            entry = JournalEntry.objects.get(
                id=pk,
                user=request.user,
                is_deleted=False
            )
        except JournalEntry.DoesNotExist:
            return Response({
                'success': False,
                'error': {'code': 'NOT_FOUND', 'message': 'Entry not found'}
            }, status=status.HTTP_404_NOT_FOUND)
        
        serializer = JournalEntryUpdateSerializer(
            entry,
            data=request.data,
            partial=True
        )
        
        if serializer.is_valid():
            serializer.save()
            return Response({
                'success': True,
                'data': JournalEntrySerializer(entry).data,
                'meta': {'message': 'Entry updated'}
            })
        
        return Response({
            'success': False,
            'error': {
                'code': 'VALIDATION_ERROR',
                'details': serializer.errors
            }
        }, status=status.HTTP_400_BAD_REQUEST)
    
    @extend_schema(tags=['Journal'])
    def delete(self, request, pk):
        """Soft delete journal entry."""
        try:
            entry = JournalEntry.objects.get(
                id=pk,
                user=request.user,
                is_deleted=False
            )
        except JournalEntry.DoesNotExist:
            return Response({
                'success': False,
                'error': {'code': 'NOT_FOUND', 'message': 'Entry not found'}
            }, status=status.HTTP_404_NOT_FOUND)
        
        entry.is_deleted = True
        entry.deleted_at = timezone.now()
        entry.save()
        
        return Response({
            'success': True,
            'data': None,
            'meta': {'message': 'Entry deleted'}
        })


class JournalPromptListView(APIView):
    """Journal prompts endpoint."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        parameters=[
            OpenApiParameter('category', str, description='Filter by category'),
            OpenApiParameter('mood', str, description='Filter by mood tag'),
        ],
        responses={200: JournalPromptSerializer(many=True)},
        tags=['Journal']
    )
    def get(self, request):
        """Get journal prompts."""
        prompts = JournalPrompt.objects.filter(is_active=True)
        
        # Filter by category
        category = request.query_params.get('category')
        if category:
            prompts = prompts.filter(category=category)
        
        # Filter by mood
        mood = request.query_params.get('mood')
        if mood:
            prompts = prompts.filter(mood_tags__contains=[mood])
        
        # Get random prompts
        random_count = request.query_params.get('random')
        if random_count:
            prompts = prompts.order_by('?')[:int(random_count)]
        
        serializer = JournalPromptSerializer(prompts, many=True)
        return Response({
            'success': True,
            'data': serializer.data
        })


class GratitudeEntryView(APIView):
    """Gratitude entries endpoint."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: GratitudeEntrySerializer(many=True)},
        tags=['Journal']
    )
    def get(self, request):
        """Get gratitude entries."""
        days = int(request.query_params.get('days', 30))
        start_date = timezone.now().date() - timedelta(days=days)
        
        entries = GratitudeEntry.objects.filter(
            user=request.user,
            entry_date__gte=start_date
        ).order_by('-entry_date')
        
        serializer = GratitudeEntrySerializer(entries, many=True)
        return Response({
            'success': True,
            'data': serializer.data
        })
    
    @extend_schema(
        request=GratitudeEntryCreateSerializer,
        responses={201: GratitudeEntrySerializer},
        tags=['Journal']
    )
    def post(self, request):
        """Create gratitude entry."""
        serializer = GratitudeEntryCreateSerializer(
            data=request.data,
            context={'request': request}
        )
        
        if serializer.is_valid():
            entry = serializer.save()
            return Response({
                'success': True,
                'data': GratitudeEntrySerializer(entry).data,
                'meta': {'message': 'Gratitude entry created'}
            }, status=status.HTTP_201_CREATED)
        
        return Response({
            'success': False,
            'error': {
                'code': 'VALIDATION_ERROR',
                'details': serializer.errors
            }
        }, status=status.HTTP_400_BAD_REQUEST)


class JournalStreakView(APIView):
    """Journal streak and stats endpoint."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: JournalStreakSerializer},
        tags=['Journal']
    )
    def get(self, request):
        """Get journal streak and stats."""
        user = request.user
        
        # Get or create streak
        streak, created = JournalStreak.objects.get_or_create(user=user)
        
        # Calculate additional stats
        entries = JournalEntry.objects.filter(user=user, is_deleted=False)
        
        # This month's entries
        first_of_month = timezone.now().replace(day=1).date()
        entries_this_month = entries.filter(entry_date__gte=first_of_month).count()
        
        # Total words (approximate)
        total_words = 0
        for entry in entries:
            if entry.content:
                total_words += len(entry.content.split())
        
        # Mood distribution
        mood_distribution = entries.values('mood').annotate(
            count=Count('id')
        )
        mood_dict = {m['mood']: m['count'] for m in mood_distribution if m['mood']}
        
        return Response({
            'success': True,
            'data': {
                'streak': JournalStreakSerializer(streak).data,
                'stats': {
                    'total_entries': entries.count(),
                    'total_words': total_words,
                    'entries_this_month': entries_this_month,
                    'favorite_count': entries.filter(is_favorite=True).count(),
                    'mood_distribution': mood_dict
                }
            }
        })
