"""
Crisis Views for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- 紧急危机响应系统
- 安全计划管理
- 紧急联系人管理
- 危机资源快速访问
"""
import logging
from django.utils import timezone
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from drf_spectacular.utils import extend_schema, OpenApiParameter

from .models import (
    CrisisEvent, SafetyPlan, EmergencyContact,
    CrisisResource, CrisisNotification
)
from .serializers import (
    CrisisAlertSerializer, CrisisEventSerializer,
    CrisisResourceSerializer,
    SafetyPlanSerializer, SafetyPlanCreateSerializer,
    EmergencyContactSerializer, EmergencyContactCreateSerializer,
    CrisisStatusSerializer,
)
from .tasks import handle_crisis_event, notify_emergency_contacts

logger = logging.getLogger(__name__)


class CrisisAlertView(APIView):
    """Trigger crisis alert."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        request=CrisisAlertSerializer,
        responses={201: CrisisEventSerializer},
        tags=['Crisis']
    )
    def post(self, request):
        """Trigger a crisis alert."""
        serializer = CrisisAlertSerializer(data=request.data)
        
        if serializer.is_valid():
            user = request.user
            data = serializer.validated_data
            
            # Create crisis event
            event = CrisisEvent.objects.create(
                user=user,
                event_type='user_triggered',
                severity=data['severity'],
                trigger_source='manual',
                description=data.get('description', ''),
                status='active',
                response_actions=[{
                    'action': 'alert_created',
                    'timestamp': timezone.now().isoformat(),
                    'by': 'user'
                }]
            )
            
            logger.warning(
                f"CRISIS ALERT: User {user.email} triggered crisis alert - "
                f"Severity: {data['severity']}"
            )
            
            # Trigger async handling
            handle_crisis_event.delay(str(event.id))
            
            # If needs immediate help, notify contacts
            if data.get('needs_immediate_help'):
                notify_emergency_contacts.delay(str(user.id), str(event.id))
            
            # Return crisis resources
            resources = CrisisResource.objects.filter(
                is_active=True,
                is_24_7=True
            )[:5]
            
            return Response({
                'success': True,
                'data': {
                    'event': CrisisEventSerializer(event).data,
                    'resources': CrisisResourceSerializer(resources, many=True).data,
                    'message': 'Help is available. You are not alone.'
                },
                'meta': {
                    'hotline': '988',
                    'text_line': 'Text HOME to 741741'
                }
            }, status=status.HTTP_201_CREATED)
        
        return Response({
            'success': False,
            'error': {'code': 'VALIDATION_ERROR', 'details': serializer.errors}
        }, status=status.HTTP_400_BAD_REQUEST)


class CrisisStatusView(APIView):
    """Get current crisis status."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: CrisisStatusSerializer},
        tags=['Crisis']
    )
    def get(self, request):
        """Get user's crisis status."""
        user = request.user
        
        # Check for active crisis
        active_crisis = CrisisEvent.objects.filter(
            user=user,
            status='active'
        ).first()
        
        # Check for safety plan
        has_safety_plan = SafetyPlan.objects.filter(
            user=user,
            is_active=True
        ).exists()
        
        # Count emergency contacts
        contacts_count = EmergencyContact.objects.filter(user=user).count()
        
        # Last crisis
        last_crisis = CrisisEvent.objects.filter(user=user).order_by('-created_at').first()
        
        return Response({
            'success': True,
            'data': {
                'has_active_crisis': active_crisis is not None,
                'active_crisis': CrisisEventSerializer(active_crisis).data if active_crisis else None,
                'has_safety_plan': has_safety_plan,
                'emergency_contacts_count': contacts_count,
                'last_crisis_date': last_crisis.created_at if last_crisis else None
            }
        })


class CrisisResourceView(APIView):
    """Crisis resources endpoint."""
    
    permission_classes = [AllowAny]  # Public access for emergency
    
    @extend_schema(
        parameters=[
            OpenApiParameter('country', str, description='Filter by country'),
            OpenApiParameter('type', str, description='Filter by resource type'),
        ],
        responses={200: CrisisResourceSerializer(many=True)},
        tags=['Crisis']
    )
    def get(self, request):
        """Get crisis resources."""
        resources = CrisisResource.objects.filter(is_active=True)
        
        # Filter by country
        country = request.query_params.get('country')
        if country:
            resources = resources.filter(country__iexact=country)
        
        # Filter by type
        resource_type = request.query_params.get('type')
        if resource_type:
            resources = resources.filter(resource_type=resource_type)
        
        # Prioritize 24/7 resources
        resources = resources.order_by('-is_24_7', 'name')
        
        serializer = CrisisResourceSerializer(resources, many=True)
        
        return Response({
            'success': True,
            'data': serializer.data,
            'meta': {
                'emergency_number': '911',
                'suicide_hotline': '988',
                'crisis_text': 'Text HOME to 741741'
            }
        })


class SafetyPlanView(APIView):
    """Safety plan endpoint."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: SafetyPlanSerializer},
        tags=['Crisis']
    )
    def get(self, request):
        """Get user's safety plan."""
        plan = SafetyPlan.objects.filter(
            user=request.user,
            is_active=True
        ).first()
        
        if not plan:
            return Response({
                'success': True,
                'data': None,
                'meta': {'message': 'No safety plan found. Consider creating one.'}
            })
        
        serializer = SafetyPlanSerializer(plan)
        return Response({
            'success': True,
            'data': serializer.data
        })
    
    @extend_schema(
        request=SafetyPlanCreateSerializer,
        responses={201: SafetyPlanSerializer},
        tags=['Crisis']
    )
    def post(self, request):
        """Create or update safety plan."""
        serializer = SafetyPlanCreateSerializer(data=request.data)
        
        if serializer.is_valid():
            user = request.user
            
            # Deactivate existing plans
            SafetyPlan.objects.filter(user=user, is_active=True).update(is_active=False)
            
            # Get next version
            last_plan = SafetyPlan.objects.filter(user=user).order_by('-version').first()
            next_version = (last_plan.version + 1) if last_plan else 1
            
            # Create new plan
            plan = SafetyPlan.objects.create(
                user=user,
                version=next_version,
                is_active=True,
                **serializer.validated_data
            )
            
            logger.info(f"Safety plan created/updated for user {user.email}")
            
            return Response({
                'success': True,
                'data': SafetyPlanSerializer(plan).data,
                'meta': {'message': 'Safety plan saved successfully'}
            }, status=status.HTTP_201_CREATED)
        
        return Response({
            'success': False,
            'error': {'code': 'VALIDATION_ERROR', 'details': serializer.errors}
        }, status=status.HTTP_400_BAD_REQUEST)


class EmergencyContactView(APIView):
    """Emergency contacts endpoint."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: EmergencyContactSerializer(many=True)},
        tags=['Crisis']
    )
    def get(self, request):
        """Get emergency contacts."""
        contacts = EmergencyContact.objects.filter(
            user=request.user
        ).order_by('priority_order', '-is_primary')
        
        serializer = EmergencyContactSerializer(contacts, many=True)
        return Response({
            'success': True,
            'data': serializer.data
        })
    
    @extend_schema(
        request=EmergencyContactCreateSerializer,
        responses={201: EmergencyContactSerializer},
        tags=['Crisis']
    )
    def post(self, request):
        """Add emergency contact."""
        serializer = EmergencyContactCreateSerializer(
            data=request.data,
            context={'request': request}
        )
        
        if serializer.is_valid():
            # If setting as primary, unset others
            if serializer.validated_data.get('is_primary'):
                EmergencyContact.objects.filter(
                    user=request.user,
                    is_primary=True
                ).update(is_primary=False)
            
            contact = serializer.save()
            
            return Response({
                'success': True,
                'data': EmergencyContactSerializer(contact).data,
                'meta': {'message': 'Emergency contact added'}
            }, status=status.HTTP_201_CREATED)
        
        return Response({
            'success': False,
            'error': {'code': 'VALIDATION_ERROR', 'details': serializer.errors}
        }, status=status.HTTP_400_BAD_REQUEST)


class EmergencyContactDetailView(APIView):
    """Single emergency contact management."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        request=EmergencyContactCreateSerializer,
        responses={200: EmergencyContactSerializer},
        tags=['Crisis']
    )
    def patch(self, request, pk):
        """Update emergency contact."""
        try:
            contact = EmergencyContact.objects.get(id=pk, user=request.user)
        except EmergencyContact.DoesNotExist:
            return Response({
                'success': False,
                'error': {'code': 'NOT_FOUND', 'message': 'Contact not found'}
            }, status=status.HTTP_404_NOT_FOUND)
        
        serializer = EmergencyContactCreateSerializer(
            contact,
            data=request.data,
            partial=True,
            context={'request': request}
        )
        
        if serializer.is_valid():
            serializer.save()
            return Response({
                'success': True,
                'data': EmergencyContactSerializer(contact).data,
                'meta': {'message': 'Contact updated'}
            })
        
        return Response({
            'success': False,
            'error': {'code': 'VALIDATION_ERROR', 'details': serializer.errors}
        }, status=status.HTTP_400_BAD_REQUEST)
    
    @extend_schema(tags=['Crisis'])
    def delete(self, request, pk):
        """Delete emergency contact."""
        try:
            contact = EmergencyContact.objects.get(id=pk, user=request.user)
        except EmergencyContact.DoesNotExist:
            return Response({
                'success': False,
                'error': {'code': 'NOT_FOUND', 'message': 'Contact not found'}
            }, status=status.HTTP_404_NOT_FOUND)
        
        contact.delete()
        
        return Response({
            'success': True,
            'data': None,
            'meta': {'message': 'Contact deleted'}
        })


class CrisisEventView(APIView):
    """Crisis events history."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: CrisisEventSerializer(many=True)},
        tags=['Crisis']
    )
    def get(self, request):
        """Get crisis event history."""
        events = CrisisEvent.objects.filter(
            user=request.user
        ).order_by('-created_at')[:50]
        
        serializer = CrisisEventSerializer(events, many=True)
        return Response({
            'success': True,
            'data': serializer.data
        })


class ResolveCrisisView(APIView):
    """Resolve active crisis."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(tags=['Crisis'])
    def post(self, request, pk):
        """Mark crisis as resolved."""
        try:
            event = CrisisEvent.objects.get(
                id=pk,
                user=request.user,
                status='active'
            )
        except CrisisEvent.DoesNotExist:
            return Response({
                'success': False,
                'error': {'code': 'NOT_FOUND', 'message': 'Active crisis not found'}
            }, status=status.HTTP_404_NOT_FOUND)
        
        event.status = 'resolved'
        event.resolved_at = timezone.now()
        event.resolution_notes = request.data.get('notes', '')
        event.response_actions.append({
            'action': 'resolved_by_user',
            'timestamp': timezone.now().isoformat(),
            'notes': event.resolution_notes
        })
        event.save()
        
        logger.info(f"Crisis resolved: {event.id} for user {request.user.email}")
        
        return Response({
            'success': True,
            'data': CrisisEventSerializer(event).data,
            'meta': {'message': 'Crisis marked as resolved. We hope you are feeling better.'}
        })
