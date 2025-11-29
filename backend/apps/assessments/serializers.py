"""
Assessment Serializers for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- 可扩展的量表系统
- 自动评分计算
- 风险检测集成
"""
from rest_framework import serializers
from .models import AssessmentType, AssessmentRecord, AssessmentReminder, ComprehensiveAssessmentSession


class AssessmentTypeSerializer(serializers.ModelSerializer):
    """Assessment type serializer."""
    
    class Meta:
        model = AssessmentType
        fields = [
            'id', 'code', 'name', 'description',
            'category', 'estimated_duration_minutes',
            'recommended_frequency_days', 'is_active'
        ]


class AssessmentTypeDetailSerializer(serializers.ModelSerializer):
    """Detailed assessment type with questions."""
    
    class Meta:
        model = AssessmentType
        fields = [
            'id', 'code', 'name', 'description',
            'questions', 'scoring_rules',
            'category', 'estimated_duration_minutes',
            'recommended_frequency_days',
            'has_suicide_risk_question', 'is_active'
        ]


class AssessmentSubmitSerializer(serializers.Serializer):
    """Assessment submission serializer."""
    
    answers = serializers.ListField(
        child=serializers.IntegerField(min_value=0, max_value=4),
        help_text="List of answer values (0-4 for most scales)"
    )
    duration_seconds = serializers.IntegerField(
        required=False,
        min_value=0,
        help_text="Time taken to complete in seconds"
    )
    
    def validate_answers(self, value):
        """Validate answers match expected question count."""
        assessment_type = self.context.get('assessment_type')
        if assessment_type:
            expected_count = len(assessment_type.questions)
            if len(value) != expected_count:
                raise serializers.ValidationError(
                    f"Expected {expected_count} answers, got {len(value)}"
                )
        return value


class AssessmentRecordSerializer(serializers.ModelSerializer):
    """Assessment record serializer."""
    
    assessment_type = AssessmentTypeSerializer(read_only=True)
    
    class Meta:
        model = AssessmentRecord
        fields = [
            'id', 'assessment_type', 'score', 'severity',
            'interpretation', 'completed_at', 'duration_seconds'
        ]


class AssessmentRecordDetailSerializer(serializers.ModelSerializer):
    """Detailed assessment record with answers."""
    
    assessment_type = AssessmentTypeSerializer(read_only=True)
    
    class Meta:
        model = AssessmentRecord
        fields = [
            'id', 'assessment_type', 'answers', 'score', 'severity',
            'interpretation', 'suicide_risk', 'crisis_triggered',
            'reviewed_by', 'reviewed_at', 'reviewer_notes',
            'completed_at', 'duration_seconds'
        ]


class AssessmentHistorySerializer(serializers.ModelSerializer):
    """Assessment history serializer."""
    
    assessment_code = serializers.CharField(source='assessment_type.code')
    assessment_name = serializers.CharField(source='assessment_type.name')
    
    class Meta:
        model = AssessmentRecord
        fields = [
            'id', 'assessment_code', 'assessment_name',
            'score', 'severity', 'completed_at'
        ]


class AssessmentTrendSerializer(serializers.Serializer):
    """Assessment trend data serializer."""
    
    assessment_code = serializers.CharField()
    assessment_name = serializers.CharField()
    data_points = serializers.ListField(
        child=serializers.DictField()
    )
    trend = serializers.CharField()  # 'improving', 'stable', 'worsening'
    average_score = serializers.FloatField()
    latest_score = serializers.IntegerField()
    change_from_first = serializers.IntegerField()


class AssessmentReminderSerializer(serializers.ModelSerializer):
    """Assessment reminder serializer."""
    
    assessment_type = AssessmentTypeSerializer(read_only=True)
    
    class Meta:
        model = AssessmentReminder
        fields = [
            'id', 'assessment_type', 'frequency_days',
            'next_reminder_at', 'last_sent_at', 'is_active'
        ]


class AssessmentReminderCreateSerializer(serializers.ModelSerializer):
    """Create assessment reminder."""
    
    assessment_type_code = serializers.CharField(write_only=True)
    
    class Meta:
        model = AssessmentReminder
        fields = ['assessment_type_code', 'frequency_days', 'is_active']
    
    def validate_assessment_type_code(self, value):
        try:
            assessment_type = AssessmentType.objects.get(code=value, is_active=True)
            return assessment_type
        except AssessmentType.DoesNotExist:
            raise serializers.ValidationError("Invalid assessment type code")
    
    def create(self, validated_data):
        assessment_type = validated_data.pop('assessment_type_code')
        user = self.context['request'].user
        
        from django.utils import timezone
        from datetime import timedelta
        
        reminder, created = AssessmentReminder.objects.update_or_create(
            user=user,
            assessment_type=assessment_type,
            defaults={
                'frequency_days': validated_data.get('frequency_days', 14),
                'is_active': validated_data.get('is_active', True),
                'next_reminder_at': timezone.now() + timedelta(
                    days=validated_data.get('frequency_days', 14)
                )
            }
        )
        return reminder


class ComprehensiveSessionSerializer(serializers.ModelSerializer):
    """Comprehensive assessment session serializer for listing."""
    
    gad7_record_id = serializers.UUIDField(source='gad7_record.id', read_only=True, allow_null=True)
    phq9_record_id = serializers.UUIDField(source='phq9_record.id', read_only=True, allow_null=True)
    pss10_record_id = serializers.UUIDField(source='pss10_record.id', read_only=True, allow_null=True)
    worry_pathway_record_id = serializers.UUIDField(source='worry_pathway_record.id', read_only=True, allow_null=True)
    gad7_score = serializers.IntegerField(source='gad7_record.score', read_only=True, allow_null=True)
    phq9_score = serializers.IntegerField(source='phq9_record.score', read_only=True, allow_null=True)
    pss10_score = serializers.IntegerField(source='pss10_record.score', read_only=True, allow_null=True)
    
    class Meta:
        model = ComprehensiveAssessmentSession
        fields = [
            'id', 'overall_status', 'primary_concern', 'risk_level',
            'gad7_record_id', 'phq9_record_id', 'pss10_record_id', 'worry_pathway_record_id',
            'gad7_score', 'phq9_score', 'pss10_score',
            'worry_pathway_type', 'professional_help_recommended',
            'completed_at'
        ]


class ComprehensiveSessionDetailSerializer(serializers.ModelSerializer):
    """Detailed comprehensive assessment session serializer."""
    
    gad7_score = serializers.IntegerField(source='gad7_record.score', read_only=True, allow_null=True)
    gad7_severity = serializers.CharField(source='gad7_record.severity', read_only=True, allow_null=True)
    phq9_score = serializers.IntegerField(source='phq9_record.score', read_only=True, allow_null=True)
    phq9_severity = serializers.CharField(source='phq9_record.severity', read_only=True, allow_null=True)
    pss10_score = serializers.IntegerField(source='pss10_record.score', read_only=True, allow_null=True)
    pss10_severity = serializers.CharField(source='pss10_record.severity', read_only=True, allow_null=True)
    
    class Meta:
        model = ComprehensiveAssessmentSession
        fields = [
            'id', 'overall_status', 'primary_concern', 'risk_level',
            'gad7_score', 'gad7_severity',
            'phq9_score', 'phq9_severity',
            'pss10_score', 'pss10_severity',
            'treatment_summary', 'treatment_protocols', 'recommendations',
            'worry_pathway_type', 'worry_cortex_score', 'worry_amygdala_score', 'worry_summary',
            'professional_help_recommended',
            'completed_at', 'duration_seconds'
        ]


class ComprehensiveSessionCreateSerializer(serializers.Serializer):
    """Create comprehensive assessment session."""
    
    # Individual assessment record IDs
    gad7_record_id = serializers.UUIDField(required=False, allow_null=True)
    phq9_record_id = serializers.UUIDField(required=False, allow_null=True)
    pss10_record_id = serializers.UUIDField(required=False, allow_null=True)
    worry_pathway_record_id = serializers.UUIDField(required=False, allow_null=True)
    
    # Comprehensive results
    overall_status = serializers.ChoiceField(choices=['healthy', 'mild', 'moderate', 'severe', 'crisis'])
    primary_concern = serializers.CharField(required=False, allow_null=True, allow_blank=True)
    risk_level = serializers.ChoiceField(choices=['low', 'medium', 'high', 'critical'])
    
    # Treatment details
    treatment_summary = serializers.CharField(required=False, allow_blank=True)
    treatment_protocols = serializers.ListField(child=serializers.DictField(), required=False, default=list)
    recommendations = serializers.ListField(child=serializers.CharField(), required=False, default=list)
    
    # Worry Pathway specific
    worry_pathway_type = serializers.CharField(required=False, allow_null=True, allow_blank=True)
    worry_cortex_score = serializers.IntegerField(required=False, allow_null=True)
    worry_amygdala_score = serializers.IntegerField(required=False, allow_null=True)
    worry_summary = serializers.CharField(required=False, allow_blank=True)
    
    # Other
    professional_help_recommended = serializers.BooleanField(default=False)
    duration_seconds = serializers.IntegerField(required=False, allow_null=True)
    
    def create(self, validated_data):
        user = self.context['request'].user
        
        # Get related records
        gad7_record = None
        phq9_record = None
        pss10_record = None
        worry_record = None
        
        if validated_data.get('gad7_record_id'):
            gad7_record = AssessmentRecord.objects.filter(
                id=validated_data['gad7_record_id'],
                user=user
            ).first()
        
        if validated_data.get('phq9_record_id'):
            phq9_record = AssessmentRecord.objects.filter(
                id=validated_data['phq9_record_id'],
                user=user
            ).first()
        
        if validated_data.get('pss10_record_id'):
            pss10_record = AssessmentRecord.objects.filter(
                id=validated_data['pss10_record_id'],
                user=user
            ).first()
        
        if validated_data.get('worry_pathway_record_id'):
            worry_record = AssessmentRecord.objects.filter(
                id=validated_data['worry_pathway_record_id'],
                user=user
            ).first()
        
        session = ComprehensiveAssessmentSession.objects.create(
            user=user,
            gad7_record=gad7_record,
            phq9_record=phq9_record,
            pss10_record=pss10_record,
            worry_pathway_record=worry_record,
            overall_status=validated_data['overall_status'],
            primary_concern=validated_data.get('primary_concern'),
            risk_level=validated_data['risk_level'],
            treatment_summary=validated_data.get('treatment_summary', ''),
            treatment_protocols=validated_data.get('treatment_protocols', []),
            recommendations=validated_data.get('recommendations', []),
            worry_pathway_type=validated_data.get('worry_pathway_type'),
            worry_cortex_score=validated_data.get('worry_cortex_score'),
            worry_amygdala_score=validated_data.get('worry_amygdala_score'),
            worry_summary=validated_data.get('worry_summary', ''),
            professional_help_recommended=validated_data.get('professional_help_recommended', False),
            duration_seconds=validated_data.get('duration_seconds')
        )
        
        return session
