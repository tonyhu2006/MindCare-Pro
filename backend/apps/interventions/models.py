"""
Intervention Models for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- 可插拔的治疗模块系统（CBT, DBT, ACT等）
- 灵活的练习配置
- 效果追踪和个性化推荐
"""

import uuid
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils.translation import gettext_lazy as _
# Note: Using standard fields for development. In production, consider encryption.
# from encrypted_model_fields.fields import models.TextField, models.JSONField
from apps.users.models import User


class TherapyModule(models.Model):
    """
    Pluggable therapy module configuration.
    
    通用性设计：
    - 支持多种治疗方法（CBT, DBT, ACT, MBCT等）
    - 可配置的练习和内容
    - 租户级别的启用/禁用
    """
    
    class ModuleType(models.TextChoices):
        CBT = 'cbt', _('Cognitive Behavioral Therapy')
        DBT = 'dbt', _('Dialectical Behavior Therapy')
        ACT = 'act', _('Acceptance and Commitment Therapy')
        MBCT = 'mbct', _('Mindfulness-Based Cognitive Therapy')
        MINDFULNESS = 'mindfulness', _('Mindfulness')
        BREATHING = 'breathing', _('Breathing Exercises')
        RELAXATION = 'relaxation', _('Relaxation Techniques')
        BEHAVIORAL_ACTIVATION = 'behavioral_activation', _('Behavioral Activation')
        EXPOSURE = 'exposure', _('Exposure Therapy')
        LIFESTYLE = 'lifestyle', _('Lifestyle Interventions')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Basic Info
    code = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=255)
    module_type = models.CharField(
        max_length=30,
        choices=ModuleType.choices,
        db_index=True
    )
    description = models.TextField()
    
    # Configuration
    config = models.JSONField(
        default=dict,
        help_text="Module-specific configuration"
    )
    
    # Content
    icon = models.CharField(max_length=50, blank=True)
    color = models.CharField(max_length=7, default='#4A90A4')
    
    # Targeting
    target_conditions = models.JSONField(
        default=list,
        help_text="Conditions this module targets: ['anxiety', 'depression', 'stress']"
    )
    recommended_for_severity = models.JSONField(
        default=list,
        help_text="Severity levels: ['mild', 'moderate', 'severe']"
    )
    
    # Status
    is_active = models.BooleanField(default=True)
    requires_professional = models.BooleanField(default=False)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'therapy_modules'
        ordering = ['name']
    
    def __str__(self):
        return f"{self.name} ({self.module_type})"


class Exercise(models.Model):
    """
    Individual exercise within a therapy module.
    
    通用性设计：
    - 支持多种练习类型
    - 可配置的步骤和内容
    - 多语言支持
    """
    
    class ExerciseType(models.TextChoices):
        THOUGHT_RECORD = 'thought_record', _('Thought Record')
        BEHAVIORAL_EXPERIMENT = 'behavioral_experiment', _('Behavioral Experiment')
        EXPOSURE_TASK = 'exposure_task', _('Exposure Task')
        MINDFULNESS = 'mindfulness', _('Mindfulness')
        BREATHING = 'breathing', _('Breathing Exercise')
        BODY_SCAN = 'body_scan', _('Body Scan')
        PROGRESSIVE_RELAXATION = 'progressive_relaxation', _('Progressive Relaxation')
        GROUNDING = 'grounding', _('Grounding Exercise')
        VALUES_CLARIFICATION = 'values_clarification', _('Values Clarification')
        COMMITTED_ACTION = 'committed_action', _('Committed Action')
        DISTRESS_TOLERANCE = 'distress_tolerance', _('Distress Tolerance')
        EMOTION_REGULATION = 'emotion_regulation', _('Emotion Regulation')
        INTERPERSONAL = 'interpersonal', _('Interpersonal Skills')
        PSYCHOEDUCATION = 'psychoeducation', _('Psychoeducation')
        ACTIVITY_SCHEDULING = 'activity_scheduling', _('Activity Scheduling')
        SLEEP_HYGIENE = 'sleep_hygiene', _('Sleep Hygiene')
        NUTRITION = 'nutrition', _('Nutrition Guidance')
        EXERCISE_PHYSICAL = 'exercise_physical', _('Physical Exercise')
        OTHER = 'other', _('Other')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Relationships
    module = models.ForeignKey(
        TherapyModule,
        on_delete=models.CASCADE,
        related_name='exercises'
    )
    
    # Basic Info
    code = models.CharField(max_length=50)
    name = models.CharField(max_length=255)
    exercise_type = models.CharField(
        max_length=30,
        choices=ExerciseType.choices,
        db_index=True
    )
    description = models.TextField()
    
    # Content
    instructions = models.TextField()
    steps = models.JSONField(
        default=list,
        help_text="Step-by-step instructions"
    )
    
    # Media
    audio_url = models.URLField(blank=True)
    video_url = models.URLField(blank=True)
    image_url = models.URLField(blank=True)
    
    # Duration
    estimated_duration_minutes = models.IntegerField(default=10)
    
    # Difficulty & Progression
    difficulty_level = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        default=1,
        help_text="Difficulty level 1-5"
    )
    prerequisites = models.ManyToManyField(
        'self',
        symmetrical=False,
        blank=True,
        related_name='unlocks'
    )
    
    # Targeting
    best_for_moods = models.JSONField(
        default=list,
        help_text="Best for moods: ['anxious', 'depressed', 'stressed']"
    )
    contraindications = models.JSONField(
        default=list,
        help_text="When NOT to recommend this exercise"
    )
    
    # Form Configuration (for structured exercises)
    form_schema = models.JSONField(
        default=dict,
        blank=True,
        help_text="JSON schema for exercise form"
    )
    
    # Status
    is_active = models.BooleanField(default=True)
    order = models.IntegerField(default=0)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'exercises'
        ordering = ['module', 'order', 'name']
        unique_together = ['module', 'code']
    
    def __str__(self):
        return f"{self.module.name} - {self.name}"


class ExerciseSession(models.Model):
    """
    User's exercise session record.
    
    通用性设计：
    - 追踪完成情况
    - 效果评估
    - 支持多种数据格式
    """
    
    class SessionStatus(models.TextChoices):
        STARTED = 'started', _('Started')
        IN_PROGRESS = 'in_progress', _('In Progress')
        COMPLETED = 'completed', _('Completed')
        ABANDONED = 'abandoned', _('Abandoned')
        SKIPPED = 'skipped', _('Skipped')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Relationships
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='exercise_sessions'
    )
    exercise = models.ForeignKey(
        Exercise,
        on_delete=models.CASCADE,
        related_name='sessions'
    )
    
    # Session Data
    status = models.CharField(
        max_length=20,
        choices=SessionStatus.choices,
        default=SessionStatus.STARTED,
        db_index=True
    )
    
    # User Input (Encrypted for privacy)
    user_responses = models.JSONField(
        default=dict,
        blank=True,
        help_text="User's responses/input during exercise"
    )
    
    # Timing
    started_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(blank=True, null=True)
    duration_seconds = models.IntegerField(blank=True, null=True)
    
    # Effectiveness Rating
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
    effectiveness_rating = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        blank=True,
        null=True,
        help_text="How helpful was this exercise (1-5)"
    )
    would_do_again = models.BooleanField(blank=True, null=True)
    
    # Notes
    notes = models.TextField(blank=True)
    
    # Context
    trigger_context = models.CharField(
        max_length=50,
        blank=True,
        help_text="What triggered this exercise: 'scheduled', 'crisis', 'recommended', 'self_initiated'"
    )
    
    class Meta:
        db_table = 'exercise_sessions'
        ordering = ['-started_at']
        indexes = [
            models.Index(fields=['user', '-started_at']),
            models.Index(fields=['user', 'exercise', '-started_at']),
            models.Index(fields=['user', 'status']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.exercise.name} - {self.status}"
    
    @property
    def mood_improvement(self) -> int | None:
        """Calculate mood improvement after exercise."""
        if self.mood_before and self.mood_after:
            return self.mood_after - self.mood_before
        return None


class ThoughtRecord(models.Model):
    """
    CBT Thought Record for cognitive restructuring.
    
    通用性设计：
    - 完整的认知重构流程
    - 认知扭曲分类
    - 加密存储敏感内容
    """
    
    class CognitiveDistortion(models.TextChoices):
        ALL_OR_NOTHING = 'all_or_nothing', _('All-or-Nothing Thinking')
        OVERGENERALIZATION = 'overgeneralization', _('Overgeneralization')
        MENTAL_FILTER = 'mental_filter', _('Mental Filter')
        DISQUALIFYING_POSITIVE = 'disqualifying_positive', _('Disqualifying the Positive')
        JUMPING_TO_CONCLUSIONS = 'jumping_to_conclusions', _('Jumping to Conclusions')
        MIND_READING = 'mind_reading', _('Mind Reading')
        FORTUNE_TELLING = 'fortune_telling', _('Fortune Telling')
        MAGNIFICATION = 'magnification', _('Magnification/Catastrophizing')
        MINIMIZATION = 'minimization', _('Minimization')
        EMOTIONAL_REASONING = 'emotional_reasoning', _('Emotional Reasoning')
        SHOULD_STATEMENTS = 'should_statements', _('Should Statements')
        LABELING = 'labeling', _('Labeling')
        PERSONALIZATION = 'personalization', _('Personalization')
        BLAME = 'blame', _('Blame')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Relationships
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='thought_records'
    )
    session = models.ForeignKey(
        ExerciseSession,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='thought_records'
    )
    
    # Situation
    situation = models.TextField(
        help_text="Describe the situation that triggered the thought"
    )
    situation_date = models.DateTimeField()
    
    # Automatic Thought
    automatic_thought = models.TextField(
        help_text="What went through your mind?"
    )
    thought_believability = models.IntegerField(
        validators=[MinValueValidator(0), MaxValueValidator(100)],
        help_text="How much do you believe this thought (0-100%)"
    )
    
    # Emotions
    emotions = models.JSONField(
        help_text="List of emotions: [{'name': 'anxious', 'intensity': 80}]"
    )
    
    # Cognitive Distortions
    cognitive_distortions = models.JSONField(
        default=list,
        help_text="List of identified cognitive distortions"
    )
    
    # Evidence
    evidence_for = models.TextField(
        blank=True,
        help_text="Evidence that supports the thought"
    )
    evidence_against = models.TextField(
        blank=True,
        help_text="Evidence that contradicts the thought"
    )
    
    # Alternative Thought
    alternative_thought = models.TextField(
        blank=True,
        help_text="More balanced alternative thought"
    )
    alternative_believability = models.IntegerField(
        validators=[MinValueValidator(0), MaxValueValidator(100)],
        blank=True,
        null=True,
        help_text="How much do you believe the alternative thought (0-100%)"
    )
    
    # Outcome
    emotions_after = models.JSONField(
        blank=True,
        null=True,
        help_text="Emotions after completing the record"
    )
    thought_believability_after = models.IntegerField(
        validators=[MinValueValidator(0), MaxValueValidator(100)],
        blank=True,
        null=True,
        help_text="Believability of original thought after exercise"
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'thought_records'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', '-created_at']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - Thought Record - {self.created_at}"


class MeditationSession(models.Model):
    """
    Meditation/Mindfulness session tracking.
    
    通用性设计：
    - 支持多种冥想类型
    - 引导式和自由冥想
    - 进度追踪
    """
    
    class MeditationType(models.TextChoices):
        BREATHING = 'breathing', _('Breathing')
        BODY_SCAN = 'body_scan', _('Body Scan')
        LOVING_KINDNESS = 'loving_kindness', _('Loving Kindness')
        MINDFUL_AWARENESS = 'mindful_awareness', _('Mindful Awareness')
        VISUALIZATION = 'visualization', _('Visualization')
        PROGRESSIVE_RELAXATION = 'progressive_relaxation', _('Progressive Relaxation')
        GROUNDING = 'grounding', _('Grounding')
        SLEEP = 'sleep', _('Sleep Meditation')
        ANXIETY_RELIEF = 'anxiety_relief', _('Anxiety Relief')
        UNGUIDED = 'unguided', _('Unguided')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Relationships
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='meditation_sessions'
    )
    exercise = models.ForeignKey(
        Exercise,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='meditation_sessions'
    )
    
    # Session Info
    meditation_type = models.CharField(
        max_length=30,
        choices=MeditationType.choices,
        db_index=True
    )
    is_guided = models.BooleanField(default=True)
    
    # Duration
    planned_duration_minutes = models.IntegerField()
    actual_duration_minutes = models.IntegerField()
    
    # Quality
    focus_quality = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(10)],
        blank=True,
        null=True,
        help_text="How focused were you (1-10)"
    )
    relaxation_achieved = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(10)],
        blank=True,
        null=True,
        help_text="Level of relaxation achieved (1-10)"
    )
    
    # Mood Impact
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
    anxiety_before = models.IntegerField(
        validators=[MinValueValidator(0), MaxValueValidator(10)],
        blank=True,
        null=True
    )
    anxiety_after = models.IntegerField(
        validators=[MinValueValidator(0), MaxValueValidator(10)],
        blank=True,
        null=True
    )
    
    # Notes
    notes = models.TextField(blank=True)
    distractions = models.JSONField(
        default=list,
        blank=True,
        help_text="What distracted you during meditation"
    )
    
    # Timestamps
    started_at = models.DateTimeField()
    completed_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'meditation_sessions'
        ordering = ['-started_at']
        indexes = [
            models.Index(fields=['user', '-started_at']),
            models.Index(fields=['user', 'meditation_type']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.meditation_type} - {self.actual_duration_minutes}min"


class UserExerciseProgress(models.Model):
    """
    Track user's progress with exercises.
    
    通用性设计：
    - 解锁系统
    - 成就追踪
    - 个性化推荐数据
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='exercise_progress'
    )
    exercise = models.ForeignKey(
        Exercise,
        on_delete=models.CASCADE,
        related_name='user_progress'
    )
    
    # Progress
    times_completed = models.IntegerField(default=0)
    total_duration_minutes = models.IntegerField(default=0)
    
    # Effectiveness
    average_effectiveness = models.FloatField(blank=True, null=True)
    average_mood_improvement = models.FloatField(blank=True, null=True)
    
    # Status
    is_unlocked = models.BooleanField(default=True)
    is_favorite = models.BooleanField(default=False)
    
    # Last Activity
    last_completed_at = models.DateTimeField(blank=True, null=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'user_exercise_progress'
        unique_together = ['user', 'exercise']
        indexes = [
            models.Index(fields=['user', 'is_favorite']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.exercise.name} - {self.times_completed} times"
