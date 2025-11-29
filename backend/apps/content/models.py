"""
Content Management Models for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- 可扩展的内容类型
- 多语言支持
- 专业审核流程
"""

import uuid
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils.translation import gettext_lazy as _
from apps.users.models import User


class ContentCategory(models.Model):
    """
    Content categories for organization.
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Basic Info
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True)
    
    # Hierarchy
    parent = models.ForeignKey(
        'self',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='children'
    )
    
    # Visual
    icon = models.CharField(max_length=50, blank=True)
    color = models.CharField(max_length=7, default='#4A90A4')
    
    # Order
    order = models.IntegerField(default=0)
    
    # Status
    is_active = models.BooleanField(default=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'content_categories'
        ordering = ['order', 'name']
        verbose_name_plural = 'Content Categories'
    
    def __str__(self):
        return self.name


class Article(models.Model):
    """
    Educational articles and resources.
    
    通用性设计：
    - 多语言支持
    - 专业审核流程
    - 目标受众定位
    """
    
    class ArticleStatus(models.TextChoices):
        DRAFT = 'draft', _('Draft')
        REVIEW = 'review', _('Under Review')
        APPROVED = 'approved', _('Approved')
        PUBLISHED = 'published', _('Published')
        ARCHIVED = 'archived', _('Archived')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Basic Info
    title = models.CharField(max_length=255)
    slug = models.SlugField(unique=True, max_length=255)
    summary = models.TextField()
    content = models.TextField()
    
    # Categorization
    category = models.ForeignKey(
        ContentCategory,
        on_delete=models.SET_NULL,
        null=True,
        related_name='articles'
    )
    tags = models.JSONField(default=list)
    
    # Targeting
    target_conditions = models.JSONField(
        default=list,
        help_text="Target conditions: ['anxiety', 'depression']"
    )
    target_severity = models.JSONField(
        default=list,
        help_text="Target severity: ['mild', 'moderate', 'severe']"
    )
    target_audience = models.JSONField(
        default=list,
        help_text="Target audience: ['patient', 'family', 'therapist']"
    )
    
    # Media
    featured_image = models.URLField(blank=True)
    
    # Reading
    reading_time_minutes = models.IntegerField(default=5)
    
    # Author
    author = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        related_name='authored_articles'
    )
    
    # Review
    status = models.CharField(
        max_length=20,
        choices=ArticleStatus.choices,
        default=ArticleStatus.DRAFT,
        db_index=True
    )
    reviewed_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='reviewed_articles'
    )
    reviewed_at = models.DateTimeField(blank=True, null=True)
    review_notes = models.TextField(blank=True)
    
    # Publishing
    published_at = models.DateTimeField(blank=True, null=True)
    
    # Stats
    view_count = models.IntegerField(default=0)
    helpful_count = models.IntegerField(default=0)
    
    # SEO
    meta_title = models.CharField(max_length=255, blank=True)
    meta_description = models.TextField(blank=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'articles'
        ordering = ['-published_at', '-created_at']
        indexes = [
            models.Index(fields=['status', '-published_at']),
            models.Index(fields=['category', 'status']),
        ]
    
    def __str__(self):
        return self.title


class AudioContent(models.Model):
    """
    Audio content (meditations, guided exercises).
    
    通用性设计：
    - 多种音频类型
    - 多语言版本
    - 离线支持
    """
    
    class AudioType(models.TextChoices):
        MEDITATION = 'meditation', _('Meditation')
        BREATHING = 'breathing', _('Breathing Exercise')
        BODY_SCAN = 'body_scan', _('Body Scan')
        SLEEP = 'sleep', _('Sleep Audio')
        RELAXATION = 'relaxation', _('Relaxation')
        AFFIRMATION = 'affirmation', _('Affirmation')
        MUSIC = 'music', _('Background Music')
        NATURE = 'nature', _('Nature Sounds')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Basic Info
    title = models.CharField(max_length=255)
    description = models.TextField()
    audio_type = models.CharField(
        max_length=20,
        choices=AudioType.choices,
        db_index=True
    )
    
    # Categorization
    category = models.ForeignKey(
        ContentCategory,
        on_delete=models.SET_NULL,
        null=True,
        related_name='audio_content'
    )
    tags = models.JSONField(default=list)
    
    # Audio File
    audio_url = models.URLField()
    duration_seconds = models.IntegerField()
    file_size_bytes = models.BigIntegerField()
    
    # Thumbnail
    thumbnail_url = models.URLField(blank=True)
    
    # Targeting
    best_for_moods = models.JSONField(
        default=list,
        help_text="Best for moods: ['anxious', 'stressed', 'sleepless']"
    )
    difficulty_level = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(3)],
        default=1
    )
    
    # Narrator
    narrator_name = models.CharField(max_length=255, blank=True)
    narrator_voice = models.CharField(
        max_length=20,
        blank=True,
        help_text="'male', 'female', 'neutral'"
    )
    
    # Language
    language = models.CharField(max_length=10, default='en')
    
    # Status
    is_published = models.BooleanField(default=False)
    is_premium = models.BooleanField(default=False)
    
    # Stats
    play_count = models.IntegerField(default=0)
    completion_count = models.IntegerField(default=0)
    average_rating = models.FloatField(blank=True, null=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'audio_content'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['audio_type', 'is_published']),
            models.Index(fields=['language', 'is_published']),
        ]
    
    def __str__(self):
        return f"{self.title} ({self.audio_type})"


class VideoContent(models.Model):
    """
    Video content (tutorials, exercises).
    """
    
    class VideoType(models.TextChoices):
        TUTORIAL = 'tutorial', _('Tutorial')
        EXERCISE = 'exercise', _('Exercise Demo')
        EDUCATIONAL = 'educational', _('Educational')
        TESTIMONIAL = 'testimonial', _('Testimonial')
        THERAPY_SESSION = 'therapy_session', _('Therapy Session Example')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Basic Info
    title = models.CharField(max_length=255)
    description = models.TextField()
    video_type = models.CharField(
        max_length=20,
        choices=VideoType.choices,
        db_index=True
    )
    
    # Categorization
    category = models.ForeignKey(
        ContentCategory,
        on_delete=models.SET_NULL,
        null=True,
        related_name='video_content'
    )
    tags = models.JSONField(default=list)
    
    # Video File
    video_url = models.URLField()
    duration_seconds = models.IntegerField()
    thumbnail_url = models.URLField(blank=True)
    
    # Captions
    has_captions = models.BooleanField(default=False)
    caption_languages = models.JSONField(default=list)
    
    # Language
    language = models.CharField(max_length=10, default='en')
    
    # Status
    is_published = models.BooleanField(default=False)
    is_premium = models.BooleanField(default=False)
    
    # Stats
    view_count = models.IntegerField(default=0)
    completion_count = models.IntegerField(default=0)
    average_rating = models.FloatField(blank=True, null=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'video_content'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.title} ({self.video_type})"


class ContentRating(models.Model):
    """
    User ratings for content.
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='content_ratings'
    )
    
    # Content Reference (polymorphic)
    content_type = models.CharField(
        max_length=20,
        help_text="'article', 'audio', 'video'"
    )
    content_id = models.UUIDField()
    
    # Rating
    rating = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    is_helpful = models.BooleanField(blank=True, null=True)
    feedback = models.TextField(blank=True)
    
    # Timestamp
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'content_ratings'
        unique_together = ['user', 'content_type', 'content_id']
        indexes = [
            models.Index(fields=['content_type', 'content_id']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.content_type} - {self.rating}"


class ContentBookmark(models.Model):
    """
    User bookmarks for content.
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='bookmarks'
    )
    
    # Content Reference
    content_type = models.CharField(max_length=20)
    content_id = models.UUIDField()
    
    # Notes
    notes = models.TextField(blank=True)
    
    # Timestamp
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'content_bookmarks'
        unique_together = ['user', 'content_type', 'content_id']
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', '-created_at']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.content_type} bookmark"


class DailyTip(models.Model):
    """
    Daily tips and motivational content.
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Content
    title = models.CharField(max_length=255)
    content = models.TextField()
    
    # Targeting
    target_moods = models.JSONField(
        default=list,
        help_text="Best for moods: ['anxious', 'depressed', 'stressed']"
    )
    
    # Visual
    icon = models.CharField(max_length=50, blank=True)
    background_color = models.CharField(max_length=7, default='#4A90A4')
    
    # Language
    language = models.CharField(max_length=10, default='en')
    
    # Status
    is_active = models.BooleanField(default=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'daily_tips'
        ordering = ['-created_at']
    
    def __str__(self):
        return self.title
