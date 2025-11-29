"""
Assessment Views for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- 可扩展的量表系统（GAD-7, PHQ-9等）
- 自动评分和风险检测
- 趋势分析
"""
import logging
from django.utils import timezone
from django.db.models import Avg
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from drf_spectacular.utils import extend_schema, OpenApiParameter

from .models import AssessmentType, AssessmentRecord, AssessmentReminder, ComprehensiveAssessmentSession
from .serializers import (
    AssessmentTypeSerializer,
    AssessmentTypeDetailSerializer,
    AssessmentSubmitSerializer,
    AssessmentRecordSerializer,
    AssessmentRecordDetailSerializer,
    AssessmentHistorySerializer,
    AssessmentTrendSerializer,
    ComprehensiveSessionSerializer,
    ComprehensiveSessionDetailSerializer,
    ComprehensiveSessionCreateSerializer,
)

logger = logging.getLogger(__name__)


class AssessmentListView(APIView):
    """List available assessments."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: AssessmentTypeSerializer(many=True)},
        tags=['Assessments']
    )
    def get(self, request):
        """Get list of available assessments."""
        assessments = AssessmentType.objects.filter(is_active=True)
        
        # Filter by category if provided
        category = request.query_params.get('category')
        if category:
            assessments = assessments.filter(category=category)
        
        serializer = AssessmentTypeSerializer(assessments, many=True)
        
        return Response({
            'success': True,
            'data': serializer.data
        })


class AssessmentDetailView(APIView):
    """Get assessment details with questions."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: AssessmentTypeDetailSerializer},
        tags=['Assessments']
    )
    def get(self, request, assessment_type):
        """Get assessment type details with questions."""
        try:
            assessment = AssessmentType.objects.get(
                code=assessment_type.upper(),
                is_active=True
            )
        except AssessmentType.DoesNotExist:
            return Response({
                'success': False,
                'error': {
                    'code': 'NOT_FOUND',
                    'message': f'Assessment type {assessment_type} not found'
                }
            }, status=status.HTTP_404_NOT_FOUND)
        
        serializer = AssessmentTypeDetailSerializer(assessment)
        
        # Get user's last assessment of this type
        last_assessment = AssessmentRecord.objects.filter(
            user=request.user,
            assessment_type=assessment
        ).order_by('-completed_at').first()
        
        data = serializer.data
        if last_assessment:
            data['last_completed'] = {
                'date': last_assessment.completed_at,
                'score': last_assessment.score,
                'severity': last_assessment.severity
            }
        
        return Response({
            'success': True,
            'data': data
        })


class AssessmentSubmitView(APIView):
    """Submit assessment answers."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        request=AssessmentSubmitSerializer,
        responses={201: AssessmentRecordDetailSerializer},
        tags=['Assessments']
    )
    def post(self, request, assessment_type):
        """Submit assessment and get results."""
        try:
            assessment = AssessmentType.objects.get(
                code=assessment_type.upper(),
                is_active=True
            )
        except AssessmentType.DoesNotExist:
            return Response({
                'success': False,
                'error': {
                    'code': 'NOT_FOUND',
                    'message': f'Assessment type {assessment_type} not found'
                }
            }, status=status.HTTP_404_NOT_FOUND)
        
        serializer = AssessmentSubmitSerializer(
            data=request.data,
            context={'assessment_type': assessment}
        )
        
        if serializer.is_valid():
            try:
                answers = serializer.validated_data['answers']
                duration = serializer.validated_data.get('duration_seconds')
                
                # Calculate score
                result = assessment.calculate_score(answers)
                logger.info(f"Score calculated: {result}")
                
                # Create record
                record = AssessmentRecord.objects.create(
                    user=request.user,
                    assessment_type=assessment,
                    answers=answers,
                    score=result['score'],
                    severity=result['severity'],
                    interpretation=result['interpretation'],
                    suicide_risk=result['suicide_risk'],
                    duration_seconds=duration
                )
                
                logger.info(
                    f"Assessment submitted: {request.user.email} - "
                    f"{assessment.code} - Score: {result['score']}"
                )
                
                # Prepare response
                response_data = AssessmentRecordDetailSerializer(record).data
                
                # Add recommendations based on severity
                response_data['recommendations'] = self._get_recommendations(
                    assessment, result['severity']
                )
                
                # Check for crisis
                if result['suicide_risk']:
                    response_data['crisis_alert'] = True
                    response_data['crisis_resources'] = self._get_crisis_resources()
                
                return Response({
                    'success': True,
                    'data': response_data,
                    'meta': {
                        'message': 'Assessment completed successfully'
                    }
                }, status=status.HTTP_201_CREATED)
            except Exception as e:
                logger.error(f"Error processing assessment: {str(e)}", exc_info=True)
                return Response({
                    'success': False,
                    'error': {
                        'code': 'PROCESSING_ERROR',
                        'message': f'Error processing assessment: {str(e)}',
                        'details': {}
                    }
                }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
        return Response({
            'success': False,
            'error': {
                'code': 'VALIDATION_ERROR',
                'message': 'Invalid submission',
                'details': serializer.errors
            }
        }, status=status.HTTP_400_BAD_REQUEST)
    
    def _get_recommendations(self, assessment, severity):
        """Get recommendations based on assessment result."""
        recommendations = []
        
        if severity in ['severe', 'moderately_severe']:
            recommendations.append({
                'type': 'professional',
                'message': 'We recommend speaking with a mental health professional.',
                'priority': 'high'
            })
        
        if severity in ['moderate', 'mild']:
            recommendations.append({
                'type': 'exercise',
                'message': 'Try some of our guided exercises to help manage symptoms.',
                'priority': 'medium'
            })
        
        recommendations.append({
            'type': 'tracking',
            'message': 'Continue tracking your symptoms to monitor progress.',
            'priority': 'normal'
        })
        
        return recommendations
    
    def _get_crisis_resources(self):
        """Get crisis resources."""
        return {
            'hotlines': [
                {'name': 'National Suicide Prevention Lifeline', 'number': '988'},
                {'name': 'Crisis Text Line', 'text': 'HOME to 741741'},
            ],
            'message': 'If you are in crisis, please reach out for help immediately.'
        }


class AssessmentHistoryView(APIView):
    """Get user's assessment history."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        parameters=[
            OpenApiParameter('assessment_type', str, description='Filter by type'),
            OpenApiParameter('limit', int, description='Number of records'),
        ],
        responses={200: AssessmentHistorySerializer(many=True)},
        tags=['Assessments']
    )
    def get(self, request):
        """Get assessment history."""
        records = AssessmentRecord.objects.filter(
            user=request.user
        ).select_related('assessment_type').order_by('-completed_at')
        
        # Filter by type
        assessment_type = request.query_params.get('assessment_type')
        if assessment_type:
            records = records.filter(
                assessment_type__code=assessment_type.upper()
            )
        
        # Limit results
        limit = request.query_params.get('limit', 50)
        try:
            limit = min(int(limit), 100)
        except ValueError:
            limit = 50
        
        records = records[:limit]
        serializer = AssessmentHistorySerializer(records, many=True)
        
        return Response({
            'success': True,
            'data': serializer.data,
            'pagination': {
                'count': len(serializer.data),
                'limit': limit
            }
        })


class AssessmentTrendsView(APIView):
    """Get assessment trends and analytics."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        parameters=[
            OpenApiParameter('assessment_type', str, description='Assessment type code'),
            OpenApiParameter('days', int, description='Number of days to analyze'),
        ],
        responses={200: AssessmentTrendSerializer(many=True)},
        tags=['Assessments']
    )
    def get(self, request):
        """Get assessment trends."""
        days = request.query_params.get('days', 90)
        try:
            days = min(int(days), 365)
        except ValueError:
            days = 90
        
        start_date = timezone.now() - timezone.timedelta(days=days)
        
        # Get records
        records = AssessmentRecord.objects.filter(
            user=request.user,
            completed_at__gte=start_date
        ).select_related('assessment_type').order_by('completed_at')
        
        # Filter by type if specified
        assessment_type = request.query_params.get('assessment_type')
        if assessment_type:
            records = records.filter(
                assessment_type__code=assessment_type.upper()
            )
        
        # Group by assessment type
        trends = {}
        for record in records:
            code = record.assessment_type.code
            if code not in trends:
                trends[code] = {
                    'assessment_code': code,
                    'assessment_name': record.assessment_type.name,
                    'data_points': [],
                    'scores': []
                }
            
            trends[code]['data_points'].append({
                'date': record.completed_at.isoformat(),
                'score': record.score,
                'severity': record.severity
            })
            trends[code]['scores'].append(record.score)
        
        # Calculate trends
        result = []
        for code, data in trends.items():
            scores = data['scores']
            if len(scores) >= 2:
                # Calculate trend
                first_half_avg = sum(scores[:len(scores)//2]) / (len(scores)//2)
                second_half_avg = sum(scores[len(scores)//2:]) / (len(scores) - len(scores)//2)
                
                if second_half_avg < first_half_avg - 2:
                    trend = 'improving'
                elif second_half_avg > first_half_avg + 2:
                    trend = 'worsening'
                else:
                    trend = 'stable'
            else:
                trend = 'insufficient_data'
            
            result.append({
                'assessment_code': code,
                'assessment_name': data['assessment_name'],
                'data_points': data['data_points'],
                'trend': trend,
                'average_score': sum(scores) / len(scores) if scores else 0,
                'latest_score': scores[-1] if scores else 0,
                'change_from_first': scores[-1] - scores[0] if len(scores) >= 2 else 0
            })
        
        return Response({
            'success': True,
            'data': result,
            'meta': {
                'period_days': days,
                'start_date': start_date.isoformat()
            }
        })


class WorryPathwaySubmitView(APIView):
    """
    Submit Worry Pathway Assessment results.
    
    This assessment has special fields for pathway type and separate scores.
    """
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        request={
            'type': 'object',
            'properties': {
                'answers': {'type': 'array', 'items': {'type': 'integer'}},
                'pathway': {'type': 'string', 'enum': ['cortex', 'amygdala', 'mixed']},
                'cortex_score': {'type': 'integer'},
                'amygdala_score': {'type': 'integer'},
                'duration_seconds': {'type': 'integer'}
            },
            'required': ['answers', 'pathway', 'cortex_score', 'amygdala_score']
        },
        responses={201: AssessmentRecordDetailSerializer},
        tags=['Assessments']
    )
    def post(self, request):
        """Submit Worry Pathway assessment and save results."""
        try:
            assessment = AssessmentType.objects.get(
                code='WORRY-PATHWAY',
                is_active=True
            )
        except AssessmentType.DoesNotExist:
            return Response({
                'success': False,
                'error': {
                    'code': 'NOT_FOUND',
                    'message': 'Worry Pathway assessment type not found. Please run init_assessments.'
                }
            }, status=status.HTTP_404_NOT_FOUND)
        
        # Validate required fields
        answers = request.data.get('answers', [])
        pathway = request.data.get('pathway')
        cortex_score = request.data.get('cortex_score')
        amygdala_score = request.data.get('amygdala_score')
        duration = request.data.get('duration_seconds')
        
        if not pathway or cortex_score is None or amygdala_score is None:
            return Response({
                'success': False,
                'error': {
                    'code': 'VALIDATION_ERROR',
                    'message': 'Missing required fields: pathway, cortex_score, amygdala_score'
                }
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Calculate total score
        total_score = cortex_score + amygdala_score
        
        # Determine severity based on total score
        severity = 'minimal'
        if total_score >= 46:
            severity = 'severe'
        elif total_score >= 31:
            severity = 'moderate'
        elif total_score >= 16:
            severity = 'mild'
        
        # Get interpretation based on pathway
        interpretations = assessment.scoring_rules.get('interpretations', {})
        interpretation = interpretations.get(pathway, f'Your primary pathway is {pathway}.')
        
        # Create record with extended answers data
        extended_answers = {
            'raw_answers': answers,
            'pathway': pathway,
            'cortex_score': cortex_score,
            'amygdala_score': amygdala_score
        }
        
        record = AssessmentRecord.objects.create(
            user=request.user,
            assessment_type=assessment,
            answers=extended_answers,
            score=total_score,
            severity=severity,
            interpretation=interpretation,
            suicide_risk=False,
            duration_seconds=duration
        )
        
        logger.info(
            f"Worry Pathway submitted: {request.user.email} - "
            f"Pathway: {pathway}, Cortex: {cortex_score}, Amygdala: {amygdala_score}"
        )
        
        response_data = AssessmentRecordDetailSerializer(record).data
        response_data['pathway'] = pathway
        response_data['cortex_score'] = cortex_score
        response_data['amygdala_score'] = amygdala_score
        
        # Add pathway-specific recommendations
        response_data['recommendations'] = self._get_pathway_recommendations(pathway)
        
        return Response({
            'success': True,
            'data': response_data,
            'meta': {
                'message': 'Worry Pathway assessment completed successfully'
            }
        }, status=status.HTTP_201_CREATED)
    
    def _get_pathway_recommendations(self, pathway):
        """Get recommendations based on pathway type."""
        recommendations = {
            'cortex': [
                {'type': 'cbt', 'message': 'Cognitive Behavioral Therapy (CBT) techniques are most effective for your pathway.', 'priority': 'high'},
                {'type': 'exercise', 'message': 'Try thought challenging and cognitive restructuring exercises.', 'priority': 'medium'},
                {'type': 'tracking', 'message': 'Keep a worry journal to identify thought patterns.', 'priority': 'normal'}
            ],
            'amygdala': [
                {'type': 'relaxation', 'message': 'Relaxation and grounding techniques are most effective for your pathway.', 'priority': 'high'},
                {'type': 'exercise', 'message': 'Try deep breathing, progressive muscle relaxation, and body-based exercises.', 'priority': 'medium'},
                {'type': 'tracking', 'message': 'Practice mindfulness to become aware of physical sensations.', 'priority': 'normal'}
            ],
            'mixed': [
                {'type': 'combined', 'message': 'A combination of cognitive and body-based techniques is recommended.', 'priority': 'high'},
                {'type': 'exercise', 'message': 'Alternate between thought-based and relaxation exercises.', 'priority': 'medium'},
                {'type': 'tracking', 'message': 'Track both your thoughts and physical sensations.', 'priority': 'normal'}
            ]
        }
        return recommendations.get(pathway, recommendations['mixed'])


class ComprehensiveSessionListView(APIView):
    """List and create comprehensive assessment sessions."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: ComprehensiveSessionSerializer(many=True)},
        tags=['Comprehensive Assessments']
    )
    def get(self, request):
        """Get list of comprehensive assessment sessions."""
        sessions = ComprehensiveAssessmentSession.objects.filter(
            user=request.user
        ).select_related(
            'gad7_record', 'phq9_record', 'pss10_record', 'worry_pathway_record'
        ).order_by('-completed_at')
        
        serializer = ComprehensiveSessionSerializer(sessions, many=True)
        return Response({
            'success': True,
            'data': serializer.data
        })
    
    @extend_schema(
        request=ComprehensiveSessionCreateSerializer,
        responses={201: ComprehensiveSessionDetailSerializer},
        tags=['Comprehensive Assessments']
    )
    def post(self, request):
        """Create a new comprehensive assessment session."""
        serializer = ComprehensiveSessionCreateSerializer(
            data=request.data,
            context={'request': request}
        )
        
        if serializer.is_valid():
            session = serializer.save()
            response_serializer = ComprehensiveSessionDetailSerializer(session)
            return Response({
                'success': True,
                'data': response_serializer.data,
                'meta': {
                    'message': 'Comprehensive assessment session saved successfully'
                }
            }, status=status.HTTP_201_CREATED)
        
        return Response({
            'success': False,
            'error': {
                'code': 'VALIDATION_ERROR',
                'message': 'Invalid data',
                'details': serializer.errors
            }
        }, status=status.HTTP_400_BAD_REQUEST)


class ComprehensiveSessionDetailView(APIView):
    """Get details of a specific comprehensive assessment session."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: ComprehensiveSessionDetailSerializer},
        tags=['Comprehensive Assessments']
    )
    def get(self, request, session_id):
        """Get detailed comprehensive assessment session."""
        try:
            session = ComprehensiveAssessmentSession.objects.select_related(
                'gad7_record', 'phq9_record', 'pss10_record', 'worry_pathway_record'
            ).get(id=session_id, user=request.user)
        except ComprehensiveAssessmentSession.DoesNotExist:
            return Response({
                'success': False,
                'error': {
                    'code': 'NOT_FOUND',
                    'message': 'Comprehensive assessment session not found'
                }
            }, status=status.HTTP_404_NOT_FOUND)
        
        serializer = ComprehensiveSessionDetailSerializer(session)
        return Response({
            'success': True,
            'data': serializer.data
        })
