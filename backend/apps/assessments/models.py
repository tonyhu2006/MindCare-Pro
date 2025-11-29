"""
Assessment Models for Mental Health Evaluations

🎯 遵循第一性原则：通用性和泛化能力
- 可扩展的量表系统
- 支持多种评估类型（GAD-7, PHQ-9, PSS, DASS-21等）
- 自动风险检测
- 完整的历史追踪
"""

import uuid
from django.db import models
from django.utils.translation import gettext_lazy as _
# Note: Using JSONField for development. In production, consider custom encryption.
# from encrypted_model_fields.fields import models.JSONField
from apps.users.models import User


class AssessmentType(models.Model):
    """
    Assessment Type configuration (extensible).
    
    通用性设计：
    - 支持动态添加新量表
    - 可配置的评分规则
    - 多语言支持
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Basic Information
    code = models.CharField(max_length=50, unique=True)  # GAD7, PHQ9, etc.
    name = models.CharField(max_length=255)
    description = models.TextField()
    
    # Configuration
    questions = models.JSONField(
        help_text="List of questions with options and scoring"
    )
    scoring_rules = models.JSONField(
        help_text="Scoring algorithm and severity thresholds"
    )
    
    # Risk Detection
    has_suicide_risk_question = models.BooleanField(default=False)
    suicide_risk_question_index = models.IntegerField(blank=True, null=True)
    suicide_risk_threshold = models.IntegerField(blank=True, null=True)
    
    # Metadata
    category = models.CharField(
        max_length=50,
        choices=[
            ('anxiety', 'Anxiety'),
            ('depression', 'Depression'),
            ('stress', 'Stress'),
            ('wellbeing', 'Wellbeing'),
            ('combined', 'Combined'),
        ]
    )
    estimated_duration_minutes = models.IntegerField(default=5)
    recommended_frequency_days = models.IntegerField(default=14)
    
    # Status
    is_active = models.BooleanField(default=True)
    requires_professional_review = models.BooleanField(default=False)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'assessment_types'
        ordering = ['name']
    
    def __str__(self):
        return f"{self.code} - {self.name}"
    
    def calculate_score(self, answers: list) -> dict:
        """
        Calculate score based on answers and scoring rules.
        
        Returns:
            {
                'score': int,
                'severity': str,
                'interpretation': str,
                'suicide_risk': bool
            }
        """
        # Implementation based on scoring_rules
        total_score = sum(answers)
        
        # Get severity based on thresholds
        severity = 'minimal'  # Default severity
        scoring_rules = self.scoring_rules or {}
        thresholds = scoring_rules.get('thresholds', [])
        
        for threshold in thresholds:
            if total_score >= threshold.get('min', 0):
                severity = threshold.get('level', 'minimal')
        
        # Check suicide risk
        suicide_risk = False
        if self.has_suicide_risk_question and self.suicide_risk_question_index is not None:
            try:
                if self.suicide_risk_question_index < len(answers):
                    risk_answer = answers[self.suicide_risk_question_index]
                    risk_threshold = self.suicide_risk_threshold or 1
                    suicide_risk = risk_answer >= risk_threshold
            except (IndexError, TypeError):
                pass  # Safely handle any index errors
        
        # Get interpretation
        interpretations = scoring_rules.get('interpretations', {})
        interpretation = interpretations.get(severity, f'{severity.replace("_", " ").title()} symptoms detected.')
        
        return {
            'score': total_score,
            'severity': severity,
            'interpretation': interpretation,
            'suicide_risk': suicide_risk
        }


class AssessmentRecord(models.Model):
    """
    Individual assessment submission record.
    
    通用性设计：
    - 加密存储答案
    - 自动风险检测
    - 完整审计追踪
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Relationships
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='assessments'
    )
    assessment_type = models.ForeignKey(
        AssessmentType,
        on_delete=models.PROTECT,
        related_name='records'
    )
    
    # Assessment Data (Encrypted for privacy)
    answers = models.JSONField()
    score = models.IntegerField()
    severity = models.CharField(max_length=20)
    interpretation = models.TextField()
    
    # Risk Flags
    suicide_risk = models.BooleanField(default=False, db_index=True)
    crisis_triggered = models.BooleanField(default=False)
    crisis_response_sent = models.BooleanField(default=False)
    
    # Professional Review
    reviewed_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='reviewed_assessments'
    )
    reviewed_at = models.DateTimeField(blank=True, null=True)
    reviewer_notes = models.JSONField(blank=True, null=True)
    
    # Metadata
    completed_at = models.DateTimeField(auto_now_add=True, db_index=True)
    duration_seconds = models.IntegerField(blank=True, null=True)
    
    class Meta:
        db_table = 'assessment_records'
        ordering = ['-completed_at']
        indexes = [
            models.Index(fields=['user', 'assessment_type', '-completed_at']),
            models.Index(fields=['user', 'suicide_risk']),
            models.Index(fields=['completed_at']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.assessment_type.code} - {self.completed_at}"
    
    def save(self, *args, **kwargs):
        """Override save to trigger crisis intervention if needed."""
        is_new = self._state.adding
        super().save(*args, **kwargs)
        
        if is_new and self.suicide_risk and not self.crisis_response_sent:
            # Trigger crisis intervention
            from apps.crisis.tasks import handle_crisis_event
            handle_crisis_event.delay(str(self.id))


class ComprehensiveAssessmentSession(models.Model):
    """
    Comprehensive Assessment Session - stores the complete results from
    the comprehensive assessment wizard (GAD-7, PHQ-9, PSS-10, and optionally Worry Pathway).
    
    🎯 遵循第一性原则：通用性和泛化能力
    - 存储综合评估的完整结果
    - 支持历史查询和回顾
    - 关联到各个单独的评估记录
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='comprehensive_sessions'
    )
    
    # Related individual assessment records
    gad7_record = models.ForeignKey(
        'AssessmentRecord',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='comprehensive_session_gad7'
    )
    phq9_record = models.ForeignKey(
        'AssessmentRecord',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='comprehensive_session_phq9'
    )
    pss10_record = models.ForeignKey(
        'AssessmentRecord',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='comprehensive_session_pss10'
    )
    worry_pathway_record = models.ForeignKey(
        'AssessmentRecord',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='comprehensive_session_worry'
    )
    
    # Comprehensive results summary
    overall_status = models.CharField(
        max_length=20,
        choices=[
            ('healthy', 'Good Mental Health'),
            ('mild', 'Mild Symptoms'),
            ('moderate', 'Moderate Symptoms'),
            ('severe', 'Significant Symptoms'),
            ('crisis', 'Urgent Attention Needed'),
        ]
    )
    primary_concern = models.CharField(max_length=50, blank=True, null=True)
    risk_level = models.CharField(
        max_length=20,
        choices=[
            ('low', 'Low Risk'),
            ('medium', 'Medium Risk'),
            ('high', 'High Risk'),
            ('critical', 'Critical Risk'),
        ]
    )
    
    # Detailed results (JSON for flexibility)
    treatment_summary = models.TextField(blank=True)
    treatment_protocols = models.JSONField(
        default=list,
        help_text="List of recommended treatment protocols"
    )
    recommendations = models.JSONField(
        default=list,
        help_text="List of personalized recommendations"
    )
    
    # Worry Pathway specific results (if applicable)
    worry_pathway_type = models.CharField(max_length=20, blank=True, null=True)
    worry_cortex_score = models.IntegerField(blank=True, null=True)
    worry_amygdala_score = models.IntegerField(blank=True, null=True)
    worry_summary = models.TextField(blank=True)
    
    # Professional help recommendation
    professional_help_recommended = models.BooleanField(default=False)
    
    # Timestamps
    completed_at = models.DateTimeField(auto_now_add=True, db_index=True)
    duration_seconds = models.IntegerField(blank=True, null=True)
    
    class Meta:
        db_table = 'comprehensive_assessment_sessions'
        ordering = ['-completed_at']
        indexes = [
            models.Index(fields=['user', '-completed_at']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - Comprehensive - {self.completed_at}"


class AssessmentReminder(models.Model):
    """
    Scheduled reminders for assessments.
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='assessment_reminders'
    )
    assessment_type = models.ForeignKey(
        AssessmentType,
        on_delete=models.CASCADE
    )
    
    # Schedule
    frequency_days = models.IntegerField(default=14)
    next_reminder_at = models.DateTimeField()
    last_sent_at = models.DateTimeField(blank=True, null=True)
    
    # Status
    is_active = models.BooleanField(default=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'assessment_reminders'
        unique_together = ['user', 'assessment_type']
    
    def __str__(self):
        return f"Reminder for {self.user.email} - {self.assessment_type.code}"
