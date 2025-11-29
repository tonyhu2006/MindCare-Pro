"""
Tracking Serializers for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- 灵活的症状追踪
- 多维度数据记录
- 趋势分析支持
"""
from rest_framework import serializers
from .models import MoodRecord, SleepRecord, PhysicalSymptomRecord, ActivityRecord, DailyCheckIn


class MoodRecordSerializer(serializers.ModelSerializer):
    """Mood record serializer."""
    
    class Meta:
        model = MoodRecord
        fields = [
            'id', 'mood_type', 'intensity', 'triggers', 'activities',
            'location', 'coping_strategies', 'coping_effectiveness',
            'notes', 'recorded_at', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class MoodRecordCreateSerializer(serializers.ModelSerializer):
    """Create mood record serializer."""
    
    class Meta:
        model = MoodRecord
        fields = [
            'mood_type', 'intensity', 'triggers', 'activities',
            'location', 'coping_strategies', 'coping_effectiveness',
            'notes', 'recorded_at'
        ]
    
    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class SleepRecordSerializer(serializers.ModelSerializer):
    """Sleep record serializer."""
    
    class Meta:
        model = SleepRecord
        fields = [
            'id', 'sleep_date', 'bedtime', 'wake_time',
            'total_sleep_minutes', 'time_to_fall_asleep_minutes',
            'awakenings_count', 'quality', 'quality_score',
            'factors_affecting_sleep', 'had_nightmares', 'dream_notes',
            'wearable_data', 'data_source', 'notes',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class SleepRecordCreateSerializer(serializers.ModelSerializer):
    """Create sleep record serializer."""
    
    class Meta:
        model = SleepRecord
        fields = [
            'sleep_date', 'bedtime', 'wake_time',
            'total_sleep_minutes', 'time_to_fall_asleep_minutes',
            'awakenings_count', 'quality', 'quality_score',
            'factors_affecting_sleep', 'had_nightmares', 'dream_notes',
            'wearable_data', 'data_source', 'notes'
        ]
    
    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class PhysicalSymptomSerializer(serializers.ModelSerializer):
    """Physical symptom serializer."""
    
    class Meta:
        model = PhysicalSymptomRecord
        fields = [
            'id', 'symptom_type', 'severity', 'duration_minutes',
            'associated_mood', 'triggers', 'relief_measures',
            'relief_effectiveness', 'notes', 'recorded_at', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class PhysicalSymptomCreateSerializer(serializers.ModelSerializer):
    """Create physical symptom serializer."""
    
    class Meta:
        model = PhysicalSymptomRecord
        fields = [
            'symptom_type', 'severity', 'duration_minutes',
            'associated_mood', 'triggers', 'relief_measures',
            'relief_effectiveness', 'notes', 'recorded_at'
        ]
    
    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class ActivityRecordSerializer(serializers.ModelSerializer):
    """Activity record serializer."""
    
    class Meta:
        model = ActivityRecord
        fields = [
            'id', 'activity_name', 'category', 'duration_minutes',
            'pleasure_rating', 'mastery_rating',
            'mood_before', 'mood_after', 'was_planned', 'completed',
            'notes', 'activity_date', 'activity_time', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class ActivityRecordCreateSerializer(serializers.ModelSerializer):
    """Create activity record serializer."""
    
    class Meta:
        model = ActivityRecord
        fields = [
            'activity_name', 'category', 'duration_minutes',
            'pleasure_rating', 'mastery_rating',
            'mood_before', 'mood_after', 'was_planned', 'completed',
            'notes', 'activity_date', 'activity_time'
        ]
    
    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class DailyCheckInSerializer(serializers.ModelSerializer):
    """Daily check-in serializer."""
    
    wellness_score = serializers.FloatField(read_only=True)
    
    class Meta:
        model = DailyCheckIn
        fields = [
            'id', 'check_in_date', 'overall_mood', 'anxiety_level',
            'depression_level', 'energy_level', 'sleep_quality', 'sleep_hours',
            'took_medication', 'exercised', 'ate_well', 'practiced_mindfulness',
            'connected_with_others', 'went_outside', 'custom_checks',
            'gratitude_items', 'daily_goals', 'goals_completed',
            'notes', 'wellness_score', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'wellness_score', 'created_at', 'updated_at']


class DailyCheckInCreateSerializer(serializers.ModelSerializer):
    """Create daily check-in serializer."""
    
    class Meta:
        model = DailyCheckIn
        fields = [
            'check_in_date', 'overall_mood', 'anxiety_level',
            'depression_level', 'energy_level', 'sleep_quality', 'sleep_hours',
            'took_medication', 'exercised', 'ate_well', 'practiced_mindfulness',
            'connected_with_others', 'went_outside', 'custom_checks',
            'gratitude_items', 'daily_goals', 'goals_completed', 'notes'
        ]
    
    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class TrackingHistorySerializer(serializers.Serializer):
    """Combined tracking history."""
    
    date = serializers.DateField()
    mood_records = MoodRecordSerializer(many=True)
    sleep_record = SleepRecordSerializer(allow_null=True)
    physical_symptoms = PhysicalSymptomSerializer(many=True)
    activities = ActivityRecordSerializer(many=True)
    daily_checkin = DailyCheckInSerializer(allow_null=True)


class TrackingAnalyticsSerializer(serializers.Serializer):
    """Tracking analytics data."""
    
    period_days = serializers.IntegerField()
    mood_summary = serializers.DictField()
    sleep_summary = serializers.DictField()
    activity_summary = serializers.DictField()
    wellness_trend = serializers.ListField()
