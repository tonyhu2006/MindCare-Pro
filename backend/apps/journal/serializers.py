"""
Journal Serializers for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- 端到端加密日记
- 灵活的提示系统
- 连续记录追踪
"""
from rest_framework import serializers
from .models import JournalEntry, JournalAttachment, JournalPrompt, GratitudeEntry, JournalStreak


class JournalAttachmentSerializer(serializers.ModelSerializer):
    """Journal attachment serializer."""
    
    class Meta:
        model = JournalAttachment
        fields = ['id', 'attachment_type', 'file_url', 'file_name', 'file_size', 'created_at']
        read_only_fields = ['id', 'created_at']


class JournalEntrySerializer(serializers.ModelSerializer):
    """Journal entry serializer."""
    
    attachments = JournalAttachmentSerializer(many=True, read_only=True)
    word_count = serializers.SerializerMethodField()
    
    class Meta:
        model = JournalEntry
        fields = [
            'id', 'title', 'content', 'mood', 'mood_intensity',
            'tags', 'is_favorite', 'is_private', 'prompt',
            'word_count', 'attachments', 'entry_date', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'word_count', 'created_at', 'updated_at']
    
    def get_word_count(self, obj):
        if obj.content:
            return len(obj.content.split())
        return 0


class JournalEntryCreateSerializer(serializers.ModelSerializer):
    """Create journal entry serializer."""
    
    class Meta:
        model = JournalEntry
        fields = [
            'title', 'content', 'mood', 'mood_intensity',
            'tags', 'is_favorite', 'is_private', 'prompt', 'entry_date'
        ]
    
    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class JournalEntryUpdateSerializer(serializers.ModelSerializer):
    """Update journal entry serializer."""
    
    class Meta:
        model = JournalEntry
        fields = [
            'title', 'content', 'mood', 'mood_intensity',
            'tags', 'is_favorite', 'is_private'
        ]


class JournalPromptSerializer(serializers.ModelSerializer):
    """Journal prompt serializer."""
    
    class Meta:
        model = JournalPrompt
        fields = [
            'id', 'prompt_text', 'category', 'mood_tags',
            'difficulty_level', 'is_active'
        ]


class GratitudeEntrySerializer(serializers.ModelSerializer):
    """Gratitude entry serializer."""
    
    class Meta:
        model = GratitudeEntry
        fields = [
            'id', 'items', 'reflection', 'mood_impact',
            'entry_date', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class GratitudeEntryCreateSerializer(serializers.ModelSerializer):
    """Create gratitude entry serializer."""
    
    class Meta:
        model = GratitudeEntry
        fields = ['items', 'reflection', 'mood_impact', 'entry_date']
    
    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class JournalStreakSerializer(serializers.ModelSerializer):
    """Journal streak serializer."""
    
    class Meta:
        model = JournalStreak
        fields = [
            'id', 'current_streak', 'longest_streak',
            'total_entries', 'last_entry_date',
            'streak_start_date', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class JournalStatsSerializer(serializers.Serializer):
    """Journal statistics serializer."""
    
    total_entries = serializers.IntegerField()
    total_words = serializers.IntegerField()
    current_streak = serializers.IntegerField()
    longest_streak = serializers.IntegerField()
    entries_this_month = serializers.IntegerField()
    favorite_count = serializers.IntegerField()
    mood_distribution = serializers.DictField()
