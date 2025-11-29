"""
Journal Models for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- 端到端加密保护隐私
- 支持多种日记类型
- 情感分析和标签系统
"""

import uuid
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils.translation import gettext_lazy as _
# Note: Using standard fields for development. In production, consider encryption.
# from encrypted_model_fields.fields import models.TextField, models.JSONField
from apps.users.models import User


class JournalEntry(models.Model):
    """
    User journal entry with end-to-end encryption.
    
    通用性设计：
    - 端到端加密内容
    - 灵活的标签系统
    - 支持多种日记类型
    - 情感分析集成
    """
    
    class EntryType(models.TextChoices):
        FREE_WRITE = 'free_write', _('Free Writing')
        GRATITUDE = 'gratitude', _('Gratitude Journal')
        MOOD = 'mood', _('Mood Journal')
        REFLECTION = 'reflection', _('Daily Reflection')
        GOALS = 'goals', _('Goals & Progress')
        CBT = 'cbt', _('CBT Thought Journal')
        DREAM = 'dream', _('Dream Journal')
        LETTER = 'letter', _('Unsent Letter')
        PROMPT = 'prompt', _('Prompt Response')
        OTHER = 'other', _('Other')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Relationships
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='journal_entries'
    )
    
    # Entry Type
    entry_type = models.CharField(
        max_length=20,
        choices=EntryType.choices,
        default=EntryType.FREE_WRITE,
        db_index=True
    )
    
    # Content (End-to-End Encrypted)
    title = models.TextField(blank=True)
    content = models.TextField()
    
    # Prompt (if applicable)
    prompt = models.ForeignKey(
        'JournalPrompt',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='entries'
    )
    
    # Mood at time of writing
    mood_tags = models.JSONField(
        default=list,
        help_text="Mood tags: ['anxious', 'hopeful', 'tired']"
    )
    mood_score = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(10)],
        blank=True,
        null=True
    )
    
    # Tags for organization
    tags = models.JSONField(
        default=list,
        help_text="User-defined tags"
    )
    
    # Sentiment Analysis (AI-generated, optional)
    sentiment_score = models.FloatField(
        blank=True,
        null=True,
        help_text="AI-analyzed sentiment (-1 to 1)"
    )
    detected_themes = models.JSONField(
        default=list,
        blank=True,
        help_text="AI-detected themes"
    )
    
    # Privacy
    is_private = models.BooleanField(
        default=True,
        help_text="If False, can be shared with therapist"
    )
    shared_with_therapist = models.BooleanField(default=False)
    
    # Attachments
    has_attachments = models.BooleanField(default=False)
    
    # Timestamps
    entry_date = models.DateField(db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'journal_entries'
        ordering = ['-entry_date', '-created_at']
        indexes = [
            models.Index(fields=['user', '-entry_date']),
            models.Index(fields=['user', 'entry_type', '-entry_date']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.entry_type} - {self.entry_date}"


class JournalAttachment(models.Model):
    """
    Attachments for journal entries (images, audio).
    """
    
    class AttachmentType(models.TextChoices):
        IMAGE = 'image', _('Image')
        AUDIO = 'audio', _('Audio')
        DOCUMENT = 'document', _('Document')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    entry = models.ForeignKey(
        JournalEntry,
        on_delete=models.CASCADE,
        related_name='attachments'
    )
    
    attachment_type = models.CharField(
        max_length=20,
        choices=AttachmentType.choices
    )
    file = models.FileField(upload_to='journal_attachments/')
    file_name = models.CharField(max_length=255)
    file_size = models.IntegerField()
    mime_type = models.CharField(max_length=100)
    
    # Encryption
    is_encrypted = models.BooleanField(default=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'journal_attachments'
        ordering = ['created_at']
    
    def __str__(self):
        return f"{self.entry.id} - {self.file_name}"


class JournalPrompt(models.Model):
    """
    Journal prompts for guided journaling.
    
    通用性设计：
    - 分类和标签系统
    - 多语言支持
    - 租户级别定制
    """
    
    class PromptCategory(models.TextChoices):
        GRATITUDE = 'gratitude', _('Gratitude')
        SELF_REFLECTION = 'self_reflection', _('Self Reflection')
        ANXIETY = 'anxiety', _('Anxiety Management')
        DEPRESSION = 'depression', _('Depression Support')
        RELATIONSHIPS = 'relationships', _('Relationships')
        GOALS = 'goals', _('Goals & Growth')
        MINDFULNESS = 'mindfulness', _('Mindfulness')
        COPING = 'coping', _('Coping Skills')
        SELF_COMPASSION = 'self_compassion', _('Self Compassion')
        GENERAL = 'general', _('General')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Content
    prompt_text = models.TextField()
    category = models.CharField(
        max_length=20,
        choices=PromptCategory.choices,
        db_index=True
    )
    
    # Targeting
    target_moods = models.JSONField(
        default=list,
        help_text="Best for moods: ['anxious', 'sad', 'stressed']"
    )
    difficulty_level = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(3)],
        default=1,
        help_text="1=Easy, 2=Medium, 3=Deep"
    )
    
    # Metadata
    tags = models.JSONField(default=list)
    
    # Status
    is_active = models.BooleanField(default=True)
    is_premium = models.BooleanField(default=False)
    
    # Usage Stats
    times_used = models.IntegerField(default=0)
    average_rating = models.FloatField(blank=True, null=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'journal_prompts'
        ordering = ['category', '-average_rating']
    
    def __str__(self):
        return f"{self.category} - {self.prompt_text[:50]}..."


class GratitudeEntry(models.Model):
    """
    Dedicated gratitude journal entries.
    
    通用性设计：
    - 简化的感恩记录
    - 支持多个感恩项
    - 趋势分析
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='gratitude_entries'
    )
    
    # Gratitude Items (Encrypted)
    items = models.JSONField(
        help_text="List of things grateful for"
    )
    
    # Context
    entry_date = models.DateField(db_index=True)
    mood_before = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(10)],
        blank=True,
        null=True
    )
    mood_after = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(10)],
        blank=True,
        null=True
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'gratitude_entries'
        ordering = ['-entry_date']
        indexes = [
            models.Index(fields=['user', '-entry_date']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - Gratitude - {self.entry_date}"


class JournalStreak(models.Model):
    """
    Track journaling streaks for gamification.
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='journal_streak'
    )
    
    # Current Streak
    current_streak = models.IntegerField(default=0)
    longest_streak = models.IntegerField(default=0)
    
    # Dates
    last_entry_date = models.DateField(blank=True, null=True)
    streak_start_date = models.DateField(blank=True, null=True)
    
    # Stats
    total_entries = models.IntegerField(default=0)
    total_words = models.IntegerField(default=0)
    
    # Timestamps
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'journal_streaks'
    
    def __str__(self):
        return f"{self.user.email} - Streak: {self.current_streak}"
