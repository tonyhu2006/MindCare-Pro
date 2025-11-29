"""
Collaboration Views for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- 灵活的协作关系管理
- 细粒度权限控制
- 安全的消息系统
"""
import logging
import uuid
from datetime import timedelta
from django.utils import timezone
from django.db.models import Q, Count, Max
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from drf_spectacular.utils import extend_schema, OpenApiParameter

from apps.users.models import User
from .models import (
    CollaborationRelationship, SharedDataAccess,
    CollaboratorNote, TreatmentPlan, Message
)
from .serializers import (
    CollaborationRelationshipSerializer,
    CollaborationInviteSerializer, PermissionUpdateSerializer,
    SharedDataAccessSerializer,
    CollaboratorNoteSerializer, CollaboratorNoteCreateSerializer,
    TreatmentPlanSerializer, TreatmentPlanCreateSerializer,
    MessageSerializer, MessageCreateSerializer, ConversationSerializer,
    CollaboratorUserSerializer,
)

logger = logging.getLogger(__name__)


class RelationshipListView(APIView):
    """List collaboration relationships."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: CollaborationRelationshipSerializer(many=True)},
        tags=['Collaboration']
    )
    def get(self, request):
        """Get all collaboration relationships."""
        user = request.user
        
        # Get relationships where user is patient or collaborator
        relationships = CollaborationRelationship.objects.filter(
            Q(patient=user) | Q(collaborator=user)
        ).select_related('patient', 'collaborator')
        
        # Filter by status
        status_filter = request.query_params.get('status')
        if status_filter:
            relationships = relationships.filter(status=status_filter)
        
        serializer = CollaborationRelationshipSerializer(relationships, many=True)
        
        return Response({
            'success': True,
            'data': serializer.data
        })


class RelationshipDetailView(APIView):
    """Single relationship management."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: CollaborationRelationshipSerializer},
        tags=['Collaboration']
    )
    def get(self, request, pk):
        """Get relationship details."""
        try:
            relationship = CollaborationRelationship.objects.get(
                Q(patient=request.user) | Q(collaborator=request.user),
                id=pk
            )
        except CollaborationRelationship.DoesNotExist:
            return Response({
                'success': False,
                'error': {'code': 'NOT_FOUND', 'message': 'Relationship not found'}
            }, status=status.HTTP_404_NOT_FOUND)
        
        serializer = CollaborationRelationshipSerializer(relationship)
        return Response({
            'success': True,
            'data': serializer.data
        })
    
    @extend_schema(
        request=PermissionUpdateSerializer,
        responses={200: CollaborationRelationshipSerializer},
        tags=['Collaboration']
    )
    def patch(self, request, pk):
        """Update relationship permissions (patient only)."""
        try:
            relationship = CollaborationRelationship.objects.get(
                patient=request.user,
                id=pk
            )
        except CollaborationRelationship.DoesNotExist:
            return Response({
                'success': False,
                'error': {'code': 'NOT_FOUND', 'message': 'Relationship not found'}
            }, status=status.HTTP_404_NOT_FOUND)
        
        serializer = PermissionUpdateSerializer(data=request.data)
        if serializer.is_valid():
            relationship.permissions = serializer.validated_data['permissions']
            relationship.save()
            
            logger.info(f"Permissions updated for relationship {pk}")
            
            return Response({
                'success': True,
                'data': CollaborationRelationshipSerializer(relationship).data,
                'meta': {'message': 'Permissions updated'}
            })
        
        return Response({
            'success': False,
            'error': {'code': 'VALIDATION_ERROR', 'details': serializer.errors}
        }, status=status.HTTP_400_BAD_REQUEST)
    
    @extend_schema(tags=['Collaboration'])
    def delete(self, request, pk):
        """Terminate relationship."""
        try:
            relationship = CollaborationRelationship.objects.get(
                Q(patient=request.user) | Q(collaborator=request.user),
                id=pk
            )
        except CollaborationRelationship.DoesNotExist:
            return Response({
                'success': False,
                'error': {'code': 'NOT_FOUND', 'message': 'Relationship not found'}
            }, status=status.HTTP_404_NOT_FOUND)
        
        relationship.status = 'terminated'
        relationship.ended_at = timezone.now()
        relationship.save()
        
        logger.info(f"Relationship terminated: {pk}")
        
        return Response({
            'success': True,
            'data': None,
            'meta': {'message': 'Relationship terminated'}
        })


class InviteCollaboratorView(APIView):
    """Invite a collaborator."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        request=CollaborationInviteSerializer,
        responses={201: CollaborationRelationshipSerializer},
        tags=['Collaboration']
    )
    def post(self, request):
        """Send collaboration invitation."""
        serializer = CollaborationInviteSerializer(data=request.data)
        
        if serializer.is_valid():
            email = serializer.validated_data['email']
            relationship_type = serializer.validated_data['relationship_type']
            permissions = serializer.validated_data.get('permissions', ['view_progress'])
            
            # Check if collaborator exists
            try:
                collaborator = User.objects.get(email=email)
            except User.DoesNotExist:
                # TODO: Send invitation email to non-user
                return Response({
                    'success': True,
                    'data': None,
                    'meta': {'message': 'Invitation sent to email'}
                }, status=status.HTTP_201_CREATED)
            
            # Check for existing relationship
            existing = CollaborationRelationship.objects.filter(
                patient=request.user,
                collaborator=collaborator,
                status__in=['pending', 'active']
            ).exists()
            
            if existing:
                return Response({
                    'success': False,
                    'error': {
                        'code': 'ALREADY_EXISTS',
                        'message': 'Relationship already exists'
                    }
                }, status=status.HTTP_400_BAD_REQUEST)
            
            # Create relationship
            relationship = CollaborationRelationship.objects.create(
                patient=request.user,
                collaborator=collaborator,
                relationship_type=relationship_type,
                status='pending',
                permissions=permissions,
                invitation_token=str(uuid.uuid4()),
                invitation_expires_at=timezone.now() + timedelta(days=7)
            )
            
            # TODO: Send notification to collaborator
            
            logger.info(f"Collaboration invitation sent: {request.user.email} -> {email}")
            
            return Response({
                'success': True,
                'data': CollaborationRelationshipSerializer(relationship).data,
                'meta': {'message': 'Invitation sent'}
            }, status=status.HTTP_201_CREATED)
        
        return Response({
            'success': False,
            'error': {'code': 'VALIDATION_ERROR', 'details': serializer.errors}
        }, status=status.HTTP_400_BAD_REQUEST)


class AcceptInvitationView(APIView):
    """Accept collaboration invitation."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(tags=['Collaboration'])
    def post(self, request, pk):
        """Accept invitation."""
        try:
            relationship = CollaborationRelationship.objects.get(
                id=pk,
                collaborator=request.user,
                status='pending'
            )
        except CollaborationRelationship.DoesNotExist:
            return Response({
                'success': False,
                'error': {'code': 'NOT_FOUND', 'message': 'Invitation not found'}
            }, status=status.HTTP_404_NOT_FOUND)
        
        # Check expiration
        if relationship.invitation_expires_at and relationship.invitation_expires_at < timezone.now():
            return Response({
                'success': False,
                'error': {'code': 'EXPIRED', 'message': 'Invitation has expired'}
            }, status=status.HTTP_400_BAD_REQUEST)
        
        relationship.status = 'active'
        relationship.started_at = timezone.now()
        relationship.save()
        
        logger.info(f"Collaboration accepted: {relationship.id}")
        
        return Response({
            'success': True,
            'data': CollaborationRelationshipSerializer(relationship).data,
            'meta': {'message': 'Invitation accepted'}
        })


class SharedDataView(APIView):
    """View shared data access logs."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: SharedDataAccessSerializer(many=True)},
        tags=['Collaboration']
    )
    def get(self, request):
        """Get data access logs."""
        user = request.user
        
        # Get access logs for patient's data
        logs = SharedDataAccess.objects.filter(
            relationship__patient=user
        ).select_related('accessor').order_by('-accessed_at')[:100]
        
        serializer = SharedDataAccessSerializer(logs, many=True)
        return Response({
            'success': True,
            'data': serializer.data
        })


class CollaboratorNoteView(APIView):
    """Collaborator notes endpoint."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: CollaboratorNoteSerializer(many=True)},
        tags=['Collaboration']
    )
    def get(self, request):
        """Get notes for a patient."""
        patient_id = request.query_params.get('patient_id')
        
        if request.user.role == 'patient':
            # Patient sees non-private notes about themselves
            notes = CollaboratorNote.objects.filter(
                patient=request.user,
                is_private=False
            )
        else:
            # Collaborator sees their notes
            if patient_id:
                notes = CollaboratorNote.objects.filter(
                    patient_id=patient_id,
                    author=request.user
                )
            else:
                notes = CollaboratorNote.objects.filter(author=request.user)
        
        notes = notes.order_by('-created_at')
        serializer = CollaboratorNoteSerializer(notes, many=True)
        
        return Response({
            'success': True,
            'data': serializer.data
        })
    
    @extend_schema(
        request=CollaboratorNoteCreateSerializer,
        responses={201: CollaboratorNoteSerializer},
        tags=['Collaboration']
    )
    def post(self, request):
        """Create collaborator note."""
        patient_id = request.data.get('patient_id')
        
        if not patient_id:
            return Response({
                'success': False,
                'error': {'code': 'VALIDATION_ERROR', 'message': 'patient_id required'}
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Verify relationship
        has_permission = CollaborationRelationship.objects.filter(
            patient_id=patient_id,
            collaborator=request.user,
            status='active',
            permissions__contains=['add_notes']
        ).exists()
        
        if not has_permission:
            return Response({
                'success': False,
                'error': {'code': 'FORBIDDEN', 'message': 'No permission to add notes'}
            }, status=status.HTTP_403_FORBIDDEN)
        
        serializer = CollaboratorNoteCreateSerializer(data=request.data)
        if serializer.is_valid():
            note = CollaboratorNote.objects.create(
                patient_id=patient_id,
                author=request.user,
                **serializer.validated_data
            )
            
            return Response({
                'success': True,
                'data': CollaboratorNoteSerializer(note).data,
                'meta': {'message': 'Note created'}
            }, status=status.HTTP_201_CREATED)
        
        return Response({
            'success': False,
            'error': {'code': 'VALIDATION_ERROR', 'details': serializer.errors}
        }, status=status.HTTP_400_BAD_REQUEST)


class TreatmentPlanView(APIView):
    """Treatment plans endpoint."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        responses={200: TreatmentPlanSerializer(many=True)},
        tags=['Collaboration']
    )
    def get(self, request):
        """Get treatment plans."""
        user = request.user
        
        if user.role == 'patient':
            plans = TreatmentPlan.objects.filter(patient=user)
        else:
            patient_id = request.query_params.get('patient_id')
            if patient_id:
                plans = TreatmentPlan.objects.filter(
                    patient_id=patient_id,
                    created_by=user
                )
            else:
                plans = TreatmentPlan.objects.filter(created_by=user)
        
        plans = plans.order_by('-created_at')
        serializer = TreatmentPlanSerializer(plans, many=True)
        
        return Response({
            'success': True,
            'data': serializer.data
        })
    
    @extend_schema(
        request=TreatmentPlanCreateSerializer,
        responses={201: TreatmentPlanSerializer},
        tags=['Collaboration']
    )
    def post(self, request):
        """Create treatment plan."""
        patient_id = request.data.get('patient_id')
        
        if not patient_id:
            return Response({
                'success': False,
                'error': {'code': 'VALIDATION_ERROR', 'message': 'patient_id required'}
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Verify relationship
        has_permission = CollaborationRelationship.objects.filter(
            patient_id=patient_id,
            collaborator=request.user,
            status='active',
            permissions__contains=['create_treatment_plan']
        ).exists()
        
        if not has_permission:
            return Response({
                'success': False,
                'error': {'code': 'FORBIDDEN', 'message': 'No permission'}
            }, status=status.HTTP_403_FORBIDDEN)
        
        serializer = TreatmentPlanCreateSerializer(data=request.data)
        if serializer.is_valid():
            plan = TreatmentPlan.objects.create(
                patient_id=patient_id,
                created_by=request.user,
                status='draft',
                **serializer.validated_data
            )
            
            return Response({
                'success': True,
                'data': TreatmentPlanSerializer(plan).data,
                'meta': {'message': 'Treatment plan created'}
            }, status=status.HTTP_201_CREATED)
        
        return Response({
            'success': False,
            'error': {'code': 'VALIDATION_ERROR', 'details': serializer.errors}
        }, status=status.HTTP_400_BAD_REQUEST)


class MessageView(APIView):
    """Messages endpoint."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        parameters=[
            OpenApiParameter('conversation_with', str, description='User ID'),
        ],
        responses={200: MessageSerializer(many=True)},
        tags=['Collaboration']
    )
    def get(self, request):
        """Get messages."""
        user = request.user
        conversation_with = request.query_params.get('conversation_with')
        
        if conversation_with:
            # Get messages in specific conversation
            messages = Message.objects.filter(
                Q(sender=user, recipient_id=conversation_with) |
                Q(sender_id=conversation_with, recipient=user)
            ).order_by('-created_at')[:100]
            
            # Mark as read
            Message.objects.filter(
                sender_id=conversation_with,
                recipient=user,
                is_read=False
            ).update(is_read=True, read_at=timezone.now())
        else:
            # Get all conversations
            messages = Message.objects.filter(
                Q(sender=user) | Q(recipient=user)
            ).order_by('-created_at')[:100]
        
        serializer = MessageSerializer(messages, many=True)
        return Response({
            'success': True,
            'data': serializer.data
        })
    
    @extend_schema(
        request=MessageCreateSerializer,
        responses={201: MessageSerializer},
        tags=['Collaboration']
    )
    def post(self, request):
        """Send message."""
        serializer = MessageCreateSerializer(data=request.data)
        
        if serializer.is_valid():
            recipient_id = serializer.validated_data['recipient_id']
            
            # Verify relationship exists
            has_relationship = CollaborationRelationship.objects.filter(
                Q(patient=request.user, collaborator_id=recipient_id) |
                Q(collaborator=request.user, patient_id=recipient_id),
                status='active'
            ).exists()
            
            if not has_relationship:
                return Response({
                    'success': False,
                    'error': {'code': 'FORBIDDEN', 'message': 'No active relationship'}
                }, status=status.HTTP_403_FORBIDDEN)
            
            message = Message.objects.create(
                sender=request.user,
                recipient_id=recipient_id,
                content=serializer.validated_data['content'],
                message_type=serializer.validated_data.get('message_type', 'text')
            )
            
            # TODO: Send real-time notification
            
            return Response({
                'success': True,
                'data': MessageSerializer(message).data,
                'meta': {'message': 'Message sent'}
            }, status=status.HTTP_201_CREATED)
        
        return Response({
            'success': False,
            'error': {'code': 'VALIDATION_ERROR', 'details': serializer.errors}
        }, status=status.HTTP_400_BAD_REQUEST)


class ConversationsView(APIView):
    """List conversations."""
    
    permission_classes = [IsAuthenticated]
    
    @extend_schema(tags=['Collaboration'])
    def get(self, request):
        """Get conversation list."""
        user = request.user
        
        # Get unique conversation partners
        sent = Message.objects.filter(sender=user).values('recipient').distinct()
        received = Message.objects.filter(recipient=user).values('sender').distinct()
        
        partner_ids = set()
        for m in sent:
            partner_ids.add(m['recipient'])
        for m in received:
            partner_ids.add(m['sender'])
        
        conversations = []
        for partner_id in partner_ids:
            partner = User.objects.get(id=partner_id)
            
            # Get last message
            last_message = Message.objects.filter(
                Q(sender=user, recipient=partner) |
                Q(sender=partner, recipient=user)
            ).order_by('-created_at').first()
            
            # Get unread count
            unread_count = Message.objects.filter(
                sender=partner,
                recipient=user,
                is_read=False
            ).count()
            
            conversations.append({
                'participant': CollaboratorUserSerializer(partner).data,
                'last_message': MessageSerializer(last_message).data if last_message else None,
                'unread_count': unread_count
            })
        
        # Sort by last message time
        conversations.sort(
            key=lambda x: x['last_message']['created_at'] if x['last_message'] else '',
            reverse=True
        )
        
        return Response({
            'success': True,
            'data': conversations
        })
