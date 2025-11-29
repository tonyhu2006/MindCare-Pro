"""
Analytics Models for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- 进度追踪和趋势分析
- 报告生成
- 洞察和建议
"""

import uuid
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils.translation import gettext_lazy as _
from apps.users.models import User


class ProgressSnapshot(models.Model):
    """
    Periodic progress snapshots for trend analysis.
    
    通用性设计：
    - 定期快照（每日/每周/每月）
    - 多维度指标
    - 支持历史对比
    """
    
    class SnapshotType(models.TextChoices):
        DAILY = 'daily', _('Daily')
        WEEKLY = 'weekly', _('Weekly')
        MONTHLY = 'monthly', _('Monthly')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='progress_snapshots'
    )
    
    # Snapshot Info
    snapshot_type = models.CharField(
        max_length=10,
        choices=SnapshotType.choices,
        db_index=True
    )
    period_start = models.DateField(db_index=True)
    period_end = models.DateField()
    
    # Assessment Metrics
    assessment_scores = models.JSONField(
        default=dict,
        help_text="{'gad7': 12, 'phq9': 8, ...}"
    )
    assessment_count = models.IntegerField(default=0)
    
    # Mood Metrics
    average_mood = models.FloatField(blank=True, null=True)
    mood_variance = models.FloatField(blank=True, null=True)
    dominant_moods = models.JSONField(default=list)
    mood_entries_count = models.IntegerField(default=0)
    
    # Anxiety/Depression Levels
    average_anxiety = models.FloatField(blank=True, null=True)
    average_depression = models.FloatField(blank=True, null=True)
    
    # Sleep Metrics
    average_sleep_quality = models.FloatField(blank=True, null=True)
    average_sleep_hours = models.FloatField(blank=True, null=True)
    sleep_entries_count = models.IntegerField(default=0)
    
    # Activity Metrics
    total_activities = models.IntegerField(default=0)
    average_pleasure = models.FloatField(blank=True, null=True)
    average_mastery = models.FloatField(blank=True, null=True)
    
    # Intervention Metrics
    exercises_completed = models.IntegerField(default=0)
    meditation_minutes = models.IntegerField(default=0)
    average_exercise_effectiveness = models.FloatField(blank=True, null=True)
    
    # Journal Metrics
    journal_entries_count = models.IntegerField(default=0)
    total_words_written = models.IntegerField(default=0)
    
    # Engagement Metrics
    app_sessions = models.IntegerField(default=0)
    total_app_minutes = models.IntegerField(default=0)
    streak_days = models.IntegerField(default=0)
    
    # Wellness Score
    wellness_score = models.FloatField(
        blank=True,
        null=True,
        help_text="Composite wellness score (0-100)"
    )
    
    # Comparison
    score_change_from_previous = models.FloatField(
        blank=True,
        null=True,
        help_text="Change from previous period"
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'progress_snapshots'
        ordering = ['-period_start']
        unique_together = ['user', 'snapshot_type', 'period_start']
        indexes = [
            models.Index(fields=['user', 'snapshot_type', '-period_start']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.snapshot_type} - {self.period_start}"


class ProgressReport(models.Model):
    """
    Generated progress reports.
    
    通用性设计：
    - 多种报告类型
    - PDF/JSON格式
    - 可分享给治疗师
    """
    
    class ReportType(models.TextChoices):
        WEEKLY = 'weekly', _('Weekly Report')
        MONTHLY = 'monthly', _('Monthly Report')
        QUARTERLY = 'quarterly', _('Quarterly Report')
        TREATMENT_SUMMARY = 'treatment_summary', _('Treatment Summary')
        CUSTOM = 'custom', _('Custom Report')
    
    class ReportStatus(models.TextChoices):
        GENERATING = 'generating', _('Generating')
        COMPLETED = 'completed', _('Completed')
        FAILED = 'failed', _('Failed')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='progress_reports'
    )
    
    # Report Info
    report_type = models.CharField(
        max_length=20,
        choices=ReportType.choices,
        db_index=True
    )
    title = models.CharField(max_length=255)
    
    # Period
    period_start = models.DateField()
    period_end = models.DateField()
    
    # Status
    status = models.CharField(
        max_length=20,
        choices=ReportStatus.choices,
        default=ReportStatus.GENERATING
    )
    
    # Content
    summary = models.TextField(blank=True)
    highlights = models.JSONField(default=list)
    recommendations = models.JSONField(default=list)
    data = models.JSONField(default=dict)
    
    # Files
    pdf_url = models.URLField(blank=True)
    
    # Sharing
    shared_with_therapist = models.BooleanField(default=False)
    shared_at = models.DateTimeField(blank=True, null=True)
    
    # Timestamps
    generated_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'progress_reports'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', '-created_at']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.report_type} - {self.period_start}"


class Insight(models.Model):
    """
    AI-generated insights and recommendations.
    
    通用性设计：
    - 多种洞察类型
    - 个性化建议
    - 可操作的推荐
    """
    
    class InsightType(models.TextChoices):
        PATTERN = 'pattern', _('Pattern Detected')
        IMPROVEMENT = 'improvement', _('Improvement Noted')
        CONCERN = 'concern', _('Area of Concern')
        RECOMMENDATION = 'recommendation', _('Recommendation')
        MILESTONE = 'milestone', _('Milestone Reached')
        TRIGGER = 'trigger', _('Trigger Identified')
        CORRELATION = 'correlation', _('Correlation Found')
    
    class Priority(models.TextChoices):
        LOW = 'low', _('Low')
        MEDIUM = 'medium', _('Medium')
        HIGH = 'high', _('High')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='insights'
    )
    
    # Insight Info
    insight_type = models.CharField(
        max_length=20,
        choices=InsightType.choices,
        db_index=True
    )
    priority = models.CharField(
        max_length=10,
        choices=Priority.choices,
        default=Priority.MEDIUM
    )
    
    # Content
    title = models.CharField(max_length=255)
    description = models.TextField()
    supporting_data = models.JSONField(
        default=dict,
        help_text="Data supporting this insight"
    )
    
    # Action
    action_type = models.CharField(
        max_length=50,
        blank=True,
        help_text="Suggested action: 'try_exercise', 'schedule_assessment', etc."
    )
    action_data = models.JSONField(
        default=dict,
        blank=True,
        help_text="Data for the action"
    )
    
    # Status
    is_read = models.BooleanField(default=False)
    is_dismissed = models.BooleanField(default=False)
    is_acted_upon = models.BooleanField(default=False)
    
    # Validity
    valid_until = models.DateTimeField(blank=True, null=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    read_at = models.DateTimeField(blank=True, null=True)
    
    class Meta:
        db_table = 'insights'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'is_read', '-created_at']),
            models.Index(fields=['user', 'insight_type', '-created_at']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.insight_type} - {self.title}"


class Goal(models.Model):
    """
    User goals and progress tracking.
    
    通用性设计：
    - SMART目标设定
    - 进度追踪
    - 里程碑系统
    """
    
    class GoalCategory(models.TextChoices):
        MENTAL_HEALTH = 'mental_health', _('Mental Health')
        SLEEP = 'sleep', _('Sleep')
        EXERCISE = 'exercise', _('Exercise')
        SOCIAL = 'social', _('Social')
        MINDFULNESS = 'mindfulness', _('Mindfulness')
        JOURNALING = 'journaling', _('Journaling')
        THERAPY = 'therapy', _('Therapy')
        CUSTOM = 'custom', _('Custom')
    
    class GoalStatus(models.TextChoices):
        ACTIVE = 'active', _('Active')
        COMPLETED = 'completed', _('Completed')
        PAUSED = 'paused', _('Paused')
        ABANDONED = 'abandoned', _('Abandoned')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='goals'
    )
    
    # Goal Info
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    category = models.CharField(
        max_length=20,
        choices=GoalCategory.choices,
        db_index=True
    )
    
    # SMART Criteria
    specific = models.TextField(
        blank=True,
        help_text="What exactly do you want to achieve?"
    )
    measurable = models.TextField(
        blank=True,
        help_text="How will you measure progress?"
    )
    achievable = models.TextField(
        blank=True,
        help_text="Is this goal realistic?"
    )
    relevant = models.TextField(
        blank=True,
        help_text="Why is this goal important to you?"
    )
    time_bound = models.TextField(
        blank=True,
        help_text="When do you want to achieve this?"
    )
    
    # Target
    target_value = models.FloatField(
        blank=True,
        null=True,
        help_text="Numeric target (e.g., 7 for 7 days/week)"
    )
    target_unit = models.CharField(
        max_length=50,
        blank=True,
        help_text="Unit of measurement (e.g., 'days', 'minutes', 'sessions')"
    )
    
    # Progress
    current_value = models.FloatField(default=0)
    progress_percentage = models.FloatField(default=0)
    
    # Timeline
    start_date = models.DateField()
    target_date = models.DateField(blank=True, null=True)
    
    # Status
    status = models.CharField(
        max_length=20,
        choices=GoalStatus.choices,
        default=GoalStatus.ACTIVE,
        db_index=True
    )
    completed_at = models.DateTimeField(blank=True, null=True)
    
    # Reminders
    reminder_enabled = models.BooleanField(default=True)
    reminder_frequency = models.CharField(
        max_length=20,
        default='daily',
        help_text="'daily', 'weekly', 'custom'"
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'goals'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'status', '-created_at']),
            models.Index(fields=['user', 'category']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.title} - {self.status}"


class GoalCheckIn(models.Model):
    """
    Goal progress check-ins.
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    goal = models.ForeignKey(
        Goal,
        on_delete=models.CASCADE,
        related_name='check_ins'
    )
    
    # Progress
    value = models.FloatField(
        help_text="Progress value for this check-in"
    )
    notes = models.TextField(blank=True)
    
    # Mood
    mood_rating = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(10)],
        blank=True,
        null=True
    )
    
    # Timestamp
    checked_in_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'goal_check_ins'
        ordering = ['-checked_in_at']
        indexes = [
            models.Index(fields=['goal', '-checked_in_at']),
        ]
    
    def __str__(self):
        return f"{self.goal.title} - {self.value} - {self.checked_in_at}"


class Milestone(models.Model):
    """
    User milestones and achievements.
    
    通用性设计：
    - 预设和自定义里程碑
    - 自动检测
    - 庆祝机制
    """
    
    class MilestoneType(models.TextChoices):
        STREAK = 'streak', _('Streak')
        ASSESSMENT_IMPROVEMENT = 'assessment_improvement', _('Assessment Improvement')
        EXERCISE_COUNT = 'exercise_count', _('Exercise Count')
        JOURNAL_COUNT = 'journal_count', _('Journal Count')
        GOAL_COMPLETED = 'goal_completed', _('Goal Completed')
        FIRST_TIME = 'first_time', _('First Time')
        CUSTOM = 'custom', _('Custom')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='milestones'
    )
    
    # Milestone Info
    milestone_type = models.CharField(
        max_length=30,
        choices=MilestoneType.choices,
        db_index=True
    )
    title = models.CharField(max_length=255)
    description = models.TextField()
    
    # Details
    value = models.FloatField(
        blank=True,
        null=True,
        help_text="Associated value (e.g., streak count, score improvement)"
    )
    related_data = models.JSONField(
        default=dict,
        blank=True,
        help_text="Additional context data"
    )
    
    # Visual
    icon = models.CharField(max_length=50, blank=True)
    celebration_shown = models.BooleanField(default=False)
    
    # Timestamp
    achieved_at = models.DateTimeField(auto_now_add=True, db_index=True)
    
    class Meta:
        db_table = 'milestones'
        ordering = ['-achieved_at']
        indexes = [
            models.Index(fields=['user', '-achieved_at']),
            models.Index(fields=['user', 'milestone_type']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.title}"
