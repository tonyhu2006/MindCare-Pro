"""
Intervention Serializers for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- 可插拔的治疗模块
- 灵活的练习配置
- 进度追踪
"""
from rest_framework import serializers
from .models import (
    TherapyModule, Exercise, ExerciseSession,
    ThoughtRecord, MeditationSession, UserExerciseProgress
)


class TherapyModuleSerializer(serializers.ModelSerializer):
    """Therapy module serializer."""
    
    exercise_count = serializers.SerializerMethodField()
    
    class Meta:
        model = TherapyModule
        fields = [
            'id', 'code', 'name', 'module_type', 'description',
            'icon', 'color', 'estimated_duration_weeks',
            'difficulty_level', 'exercise_count', 'is_active'
        ]
    
    def get_exercise_count(self, obj):
        return obj.exercises.filter(is_active=True).count()


class TherapyModuleDetailSerializer(serializers.ModelSerializer):
    """Detailed therapy module with exercises."""
    
    exercises = serializers.SerializerMethodField()
    
    class Meta:
        model = TherapyModule
        fields = [
            'id', 'code', 'name', 'module_type', 'description',
            'config', 'icon', 'color', 'estimated_duration_weeks',
            'difficulty_level', 'exercises', 'is_active'
        ]
    
    def get_exercises(self, obj):
        exercises = obj.exercises.filter(is_active=True).order_by('order')
        return ExerciseSerializer(exercises, many=True).data


class ExerciseSerializer(serializers.ModelSerializer):
    """Exercise serializer."""
    
    module_name = serializers.CharField(source='module.name', read_only=True)
    
    class Meta:
        model = Exercise
        fields = [
            'id', 'module', 'module_name', 'title', 'exercise_type',
            'description', 'instructions', 'duration_minutes',
            'difficulty_level', 'icon', 'order', 'is_active'
        ]


class ExerciseDetailSerializer(serializers.ModelSerializer):
    """Detailed exercise with content."""
    
    module = TherapyModuleSerializer(read_only=True)
    
    class Meta:
        model = Exercise
        fields = [
            'id', 'module', 'title', 'exercise_type',
            'description', 'instructions', 'content',
            'audio_url', 'video_url', 'duration_minutes',
            'difficulty_level', 'tips', 'icon', 'is_active'
        ]


class ExerciseSessionSerializer(serializers.ModelSerializer):
    """Exercise session serializer."""
    
    exercise_title = serializers.CharField(source='exercise.title', read_only=True)
    
    class Meta:
        model = ExerciseSession
        fields = [
            'id', 'exercise', 'exercise_title', 'status',
            'started_at', 'completed_at', 'duration_seconds',
            'mood_before', 'mood_after', 'effectiveness_rating',
            'notes', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class ExerciseSessionCreateSerializer(serializers.ModelSerializer):
    """Create exercise session."""
    
    class Meta:
        model = ExerciseSession
        fields = ['exercise', 'mood_before']
    
    def create(self, validated_data):
        from django.utils import timezone
        validated_data['user'] = self.context['request'].user
        validated_data['started_at'] = timezone.now()
        validated_data['status'] = 'in_progress'
        return super().create(validated_data)


class ExerciseSessionCompleteSerializer(serializers.Serializer):
    """Complete exercise session."""
    
    mood_after = serializers.IntegerField(min_value=1, max_value=10)
    effectiveness_rating = serializers.IntegerField(min_value=1, max_value=5)
    notes = serializers.CharField(required=False, allow_blank=True)
    responses = serializers.JSONField(required=False)


class ThoughtRecordSerializer(serializers.ModelSerializer):
    """Thought record serializer."""
    
    class Meta:
        model = ThoughtRecord
        fields = [
            'id', 'situation', 'automatic_thought', 'emotions',
            'emotion_intensity_before', 'cognitive_distortions',
            'evidence_for', 'evidence_against', 'balanced_thought',
            'emotion_intensity_after', 'action_plan', 'notes',
            'recorded_at', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class ThoughtRecordCreateSerializer(serializers.ModelSerializer):
    """Create thought record."""
    
    class Meta:
        model = ThoughtRecord
        fields = [
            'situation', 'automatic_thought', 'emotions',
            'emotion_intensity_before', 'cognitive_distortions',
            'evidence_for', 'evidence_against', 'balanced_thought',
            'emotion_intensity_after', 'action_plan', 'notes',
            'recorded_at'
        ]
    
    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class MeditationSessionSerializer(serializers.ModelSerializer):
    """Meditation session serializer."""
    
    class Meta:
        model = MeditationSession
        fields = [
            'id', 'meditation_type', 'guided_audio_id',
            'duration_seconds', 'completed', 'mood_before', 'mood_after',
            'focus_rating', 'notes', 'started_at', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class MeditationSessionCreateSerializer(serializers.ModelSerializer):
    """Create meditation session."""
    
    class Meta:
        model = MeditationSession
        fields = [
            'meditation_type', 'guided_audio_id',
            'duration_seconds', 'completed', 'mood_before', 'mood_after',
            'focus_rating', 'notes', 'started_at'
        ]
    
    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class UserExerciseProgressSerializer(serializers.ModelSerializer):
    """User exercise progress serializer."""
    
    exercise = ExerciseSerializer(read_only=True)
    
    class Meta:
        model = UserExerciseProgress
        fields = [
            'id', 'exercise', 'times_completed', 'total_time_seconds',
            'average_effectiveness', 'last_completed_at',
            'is_favorite', 'created_at', 'updated_at'
        ]


class InterventionHistorySerializer(serializers.Serializer):
    """Combined intervention history."""
    
    exercise_sessions = ExerciseSessionSerializer(many=True)
    thought_records = ThoughtRecordSerializer(many=True)
    meditation_sessions = MeditationSessionSerializer(many=True)
