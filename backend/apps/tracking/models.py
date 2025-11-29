"""
Symptom Tracking Models for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- 时序数据优化（支持大规模追踪）
- 灵活的数据结构（支持多种症状类型）
- 自动趋势分析
- 与评估系统联动
"""

import uuid
from django.db import models
from django.utils.translation import gettext_lazy as _
from django.core.validators import MinValueValidator, MaxValueValidator
from apps.users.models import User


class MoodRecord(models.Model):
    """
    Daily mood tracking record.
    
    通用性设计：
    - 支持多种情绪类型
    - 灵活的触发因素标记
    - 与干预措施关联
    """
    
    class MoodType(models.TextChoices):
        ANXIOUS = 'anxious', _('Anxious')
        DEPRESSED = 'depressed', _('Depressed')
        STRESSED = 'stressed', _('Stressed')
        ANGRY = 'angry', _('Angry')
        SAD = 'sad', _('Sad')
        HAPPY = 'happy', _('Happy')
        CALM = 'calm', _('Calm')
        HOPEFUL = 'hopeful', _('Hopeful')
        NEUTRAL = 'neutral', _('Neutral')
        OTHER = 'other', _('Other')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='mood_records'
    )
    
    # Mood Data
    mood_type = models.CharField(
        max_length=20,
        choices=MoodType.choices,
        db_index=True
    )
    intensity = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(10)],
        help_text="Mood intensity from 1 (mild) to 10 (severe)"
    )
    
    # Context
    triggers = models.JSONField(
        default=list,
        blank=True,
        help_text="List of triggers: ['work', 'family', 'health', etc.]"
    )
    activities = models.JSONField(
        default=list,
        blank=True,
        help_text="Activities at the time: ['working', 'exercising', etc.]"
    )
    location = models.CharField(max_length=100, blank=True)
    
    # Coping Strategies Used
    coping_strategies = models.JSONField(
        default=list,
        blank=True,
        help_text="Strategies used: ['breathing', 'meditation', 'exercise', etc.]"
    )
    coping_effectiveness = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        blank=True,
        null=True,
        help_text="How effective was the coping strategy (1-5)"
    )
    
    # Notes
    notes = models.TextField(blank=True)
    
    # Timestamps
    recorded_at = models.DateTimeField(db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'mood_records'
        ordering = ['-recorded_at']
        indexes = [
            models.Index(fields=['user', '-recorded_at']),
            models.Index(fields=['user', 'mood_type', '-recorded_at']),
            models.Index(fields=['recorded_at']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.mood_type} ({self.intensity}/10) - {self.recorded_at}"


class SleepRecord(models.Model):
    """
    Sleep quality tracking record.
    
    通用性设计：
    - 详细的睡眠指标
    - 支持可穿戴设备数据导入
    - 与情绪关联分析
    """
    
    class SleepQuality(models.TextChoices):
        VERY_POOR = 'very_poor', _('Very Poor')
        POOR = 'poor', _('Poor')
        FAIR = 'fair', _('Fair')
        GOOD = 'good', _('Good')
        EXCELLENT = 'excellent', _('Excellent')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='sleep_records'
    )
    
    # Sleep Times
    sleep_date = models.DateField(db_index=True)
    bedtime = models.TimeField()
    wake_time = models.TimeField()
    
    # Sleep Metrics
    total_sleep_minutes = models.IntegerField(
        help_text="Total sleep duration in minutes"
    )
    time_to_fall_asleep_minutes = models.IntegerField(
        blank=True,
        null=True,
        help_text="Time taken to fall asleep"
    )
    awakenings_count = models.IntegerField(
        default=0,
        help_text="Number of times woken up during night"
    )
    
    # Quality Assessment
    quality = models.CharField(
        max_length=20,
        choices=SleepQuality.choices
    )
    quality_score = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(10)],
        help_text="Sleep quality score 1-10"
    )
    
    # Factors
    factors_affecting_sleep = models.JSONField(
        default=list,
        blank=True,
        help_text="Factors: ['caffeine', 'stress', 'screen_time', 'exercise', etc.]"
    )
    
    # Dreams
    had_nightmares = models.BooleanField(default=False)
    dream_notes = models.TextField(blank=True)
    
    # Wearable Data (if available)
    wearable_data = models.JSONField(
        default=dict,
        blank=True,
        help_text="Data from wearable devices: {'deep_sleep_minutes': 90, 'rem_minutes': 60}"
    )
    data_source = models.CharField(
        max_length=50,
        default='manual',
        help_text="Data source: 'manual', 'fitbit', 'apple_health', 'google_fit'"
    )
    
    # Notes
    notes = models.TextField(blank=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'sleep_records'
        ordering = ['-sleep_date']
        unique_together = ['user', 'sleep_date']
        indexes = [
            models.Index(fields=['user', '-sleep_date']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.sleep_date} - {self.quality}"


class PhysicalSymptomRecord(models.Model):
    """
    Physical symptom tracking (anxiety/depression related).
    
    通用性设计：
    - 支持多种身体症状
    - 与情绪和评估关联
    - 趋势分析支持
    """
    
    class SymptomType(models.TextChoices):
        HEADACHE = 'headache', _('Headache')
        CHEST_TIGHTNESS = 'chest_tightness', _('Chest Tightness')
        HEART_PALPITATIONS = 'heart_palpitations', _('Heart Palpitations')
        SHORTNESS_OF_BREATH = 'shortness_of_breath', _('Shortness of Breath')
        MUSCLE_TENSION = 'muscle_tension', _('Muscle Tension')
        FATIGUE = 'fatigue', _('Fatigue')
        NAUSEA = 'nausea', _('Nausea')
        DIZZINESS = 'dizziness', _('Dizziness')
        SWEATING = 'sweating', _('Sweating')
        TREMBLING = 'trembling', _('Trembling')
        STOMACH_ISSUES = 'stomach_issues', _('Stomach Issues')
        APPETITE_CHANGE = 'appetite_change', _('Appetite Change')
        OTHER = 'other', _('Other')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='physical_symptom_records'
    )
    
    # Symptom Data
    symptom_type = models.CharField(
        max_length=30,
        choices=SymptomType.choices,
        db_index=True
    )
    severity = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(10)],
        help_text="Symptom severity from 1 (mild) to 10 (severe)"
    )
    duration_minutes = models.IntegerField(
        blank=True,
        null=True,
        help_text="Duration of symptom in minutes"
    )
    
    # Context
    associated_mood = models.ForeignKey(
        MoodRecord,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='physical_symptoms'
    )
    triggers = models.JSONField(
        default=list,
        blank=True,
        help_text="Potential triggers"
    )
    
    # Relief Measures
    relief_measures = models.JSONField(
        default=list,
        blank=True,
        help_text="Measures taken: ['rest', 'medication', 'breathing', etc.]"
    )
    relief_effectiveness = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        blank=True,
        null=True
    )
    
    # Notes
    notes = models.TextField(blank=True)
    
    # Timestamps
    recorded_at = models.DateTimeField(db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'physical_symptom_records'
        ordering = ['-recorded_at']
        indexes = [
            models.Index(fields=['user', '-recorded_at']),
            models.Index(fields=['user', 'symptom_type', '-recorded_at']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.symptom_type} ({self.severity}/10)"


class ActivityRecord(models.Model):
    """
    Daily activity tracking for behavioral activation.
    
    通用性设计：
    - 支持多种活动类型
    - 愉悦度和成就感评分
    - 与CBT行为激活关联
    """
    
    class ActivityCategory(models.TextChoices):
        EXERCISE = 'exercise', _('Exercise')
        SOCIAL = 'social', _('Social')
        WORK = 'work', _('Work')
        HOBBY = 'hobby', _('Hobby')
        SELF_CARE = 'self_care', _('Self Care')
        HOUSEHOLD = 'household', _('Household')
        RELAXATION = 'relaxation', _('Relaxation')
        OUTDOOR = 'outdoor', _('Outdoor')
        CREATIVE = 'creative', _('Creative')
        LEARNING = 'learning', _('Learning')
        OTHER = 'other', _('Other')
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='activity_records'
    )
    
    # Activity Data
    activity_name = models.CharField(max_length=255)
    category = models.CharField(
        max_length=20,
        choices=ActivityCategory.choices,
        db_index=True
    )
    duration_minutes = models.IntegerField()
    
    # Ratings (CBT Behavioral Activation)
    pleasure_rating = models.IntegerField(
        validators=[MinValueValidator(0), MaxValueValidator(10)],
        help_text="How much pleasure did this activity bring (0-10)"
    )
    mastery_rating = models.IntegerField(
        validators=[MinValueValidator(0), MaxValueValidator(10)],
        help_text="Sense of accomplishment/mastery (0-10)"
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
    
    # Planning
    was_planned = models.BooleanField(default=False)
    completed = models.BooleanField(default=True)
    
    # Notes
    notes = models.TextField(blank=True)
    
    # Timestamps
    activity_date = models.DateField(db_index=True)
    activity_time = models.TimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'activity_records'
        ordering = ['-activity_date', '-activity_time']
        indexes = [
            models.Index(fields=['user', '-activity_date']),
            models.Index(fields=['user', 'category', '-activity_date']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.activity_name} - {self.activity_date}"


class DailyCheckIn(models.Model):
    """
    Daily wellness check-in summary.
    
    通用性设计：
    - 聚合每日数据
    - 快速趋势分析
    - 支持自定义检查项
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='daily_checkins'
    )
    
    # Date
    check_in_date = models.DateField(db_index=True)
    
    # Overall Ratings
    overall_mood = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(10)]
    )
    anxiety_level = models.IntegerField(
        validators=[MinValueValidator(0), MaxValueValidator(10)]
    )
    depression_level = models.IntegerField(
        validators=[MinValueValidator(0), MaxValueValidator(10)]
    )
    energy_level = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(10)]
    )
    
    # Sleep Summary
    sleep_quality = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(10)],
        blank=True,
        null=True
    )
    sleep_hours = models.DecimalField(
        max_digits=4,
        decimal_places=2,
        blank=True,
        null=True
    )
    
    # Self-Care Checklist
    took_medication = models.BooleanField(default=False)
    exercised = models.BooleanField(default=False)
    ate_well = models.BooleanField(default=False)
    practiced_mindfulness = models.BooleanField(default=False)
    connected_with_others = models.BooleanField(default=False)
    went_outside = models.BooleanField(default=False)
    
    # Custom Check Items (Extensible)
    custom_checks = models.JSONField(
        default=dict,
        blank=True,
        help_text="Custom check items: {'drank_water': True, 'journaled': False}"
    )
    
    # Gratitude
    gratitude_items = models.JSONField(
        default=list,
        blank=True,
        help_text="Things grateful for today"
    )
    
    # Goals
    daily_goals = models.JSONField(
        default=list,
        blank=True,
        help_text="Goals for the day"
    )
    goals_completed = models.JSONField(
        default=list,
        blank=True,
        help_text="Goals that were completed"
    )
    
    # Notes
    notes = models.TextField(blank=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'daily_checkins'
        ordering = ['-check_in_date']
        unique_together = ['user', 'check_in_date']
        indexes = [
            models.Index(fields=['user', '-check_in_date']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.check_in_date}"
    
    @property
    def wellness_score(self) -> float:
        """Calculate overall wellness score (0-100)."""
        # Weighted average of various factors
        mood_score = self.overall_mood * 10
        anxiety_score = (10 - self.anxiety_level) * 10
        depression_score = (10 - self.depression_level) * 10
        energy_score = self.energy_level * 10
        
        # Self-care bonus
        self_care_count = sum([
            self.took_medication,
            self.exercised,
            self.ate_well,
            self.practiced_mindfulness,
            self.connected_with_others,
            self.went_outside
        ])
        self_care_bonus = (self_care_count / 6) * 20
        
        # Calculate weighted score
        base_score = (mood_score * 0.3 + anxiety_score * 0.2 + 
                     depression_score * 0.2 + energy_score * 0.3)
        
        return min(100, base_score * 0.8 + self_care_bonus)
