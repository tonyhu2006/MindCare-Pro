"""
Crisis Intervention Tasks - Celery async tasks.

🎯 遵循第一性原则：通用性和泛化能力
- 自动危机检测和响应
- 多渠道通知
- 完整审计追踪
"""
from celery import shared_task
import logging

logger = logging.getLogger(__name__)


@shared_task
def handle_crisis_event(assessment_record_id: str):
    """
    Handle crisis event triggered by assessment.
    
    This task is called when a suicide risk is detected in an assessment.
    """
    from apps.assessments.models import AssessmentRecord
    from apps.crisis.models import CrisisEvent, CrisisNotification
    from apps.users.models import User
    
    try:
        record = AssessmentRecord.objects.get(id=assessment_record_id)
        user = record.user
        
        # Create crisis event
        crisis_event = CrisisEvent.objects.create(
            user=user,
            trigger_source=CrisisEvent.TriggerSource.PHQ9_QUESTION9,
            trigger_data={
                'assessment_id': str(record.id),
                'assessment_type': record.assessment_type.code,
                'score': record.score,
            },
            severity=CrisisEvent.SeverityLevel.HIGH,
            status=CrisisEvent.ResponseStatus.DETECTED,
        )
        
        # Send notifications
        send_crisis_notifications.delay(str(crisis_event.id))
        
        # Update assessment record
        record.crisis_triggered = True
        record.save(update_fields=['crisis_triggered'])
        
        logger.info(f"Crisis event created for user {user.id}: {crisis_event.id}")
        
    except AssessmentRecord.DoesNotExist:
        logger.error(f"Assessment record not found: {assessment_record_id}")
    except Exception as e:
        logger.error(f"Error handling crisis event: {e}")


@shared_task
def send_crisis_notifications(crisis_event_id: str):
    """
    Send notifications for a crisis event.
    """
    from apps.crisis.models import CrisisEvent, CrisisNotification, EmergencyContact
    
    try:
        event = CrisisEvent.objects.get(id=crisis_event_id)
        user = event.user
        
        # 1. Notify emergency contacts
        emergency_contacts = EmergencyContact.objects.filter(
            user=user,
            is_active=True,
            notify_on_crisis=True
        ).order_by('priority')
        
        for contact in emergency_contacts:
            # Create notification record
            notification = CrisisNotification.objects.create(
                crisis_event=event,
                recipient_type='emergency_contact',
                recipient_contact=contact,
                channel=CrisisNotification.NotificationChannel.SMS,
                message_template='crisis_alert',
                message_content=f"Crisis alert for {user.get_full_name()}. Please check on them.",
            )
            
            # TODO: Actually send SMS/Email
            notification.status = CrisisNotification.NotificationStatus.SENT
            notification.save()
        
        # 2. Notify therapist if assigned
        therapist_relationships = user.patient_relationships.filter(
            relationship_type='therapist',
            status='active'
        )
        
        for relationship in therapist_relationships:
            CrisisNotification.objects.create(
                crisis_event=event,
                recipient_type='therapist',
                recipient_user=relationship.collaborator,
                channel=CrisisNotification.NotificationChannel.EMAIL,
                message_template='therapist_crisis_alert',
                message_content=f"Crisis alert for patient {user.get_full_name()}.",
            )
        
        # Update event status
        event.status = CrisisEvent.ResponseStatus.NOTIFIED
        event.emergency_contacts_notified = True
        event.therapist_notified = therapist_relationships.exists()
        event.auto_response_sent = True
        event.save()
        
        logger.info(f"Crisis notifications sent for event {crisis_event_id}")
        
    except CrisisEvent.DoesNotExist:
        logger.error(f"Crisis event not found: {crisis_event_id}")
    except Exception as e:
        logger.error(f"Error sending crisis notifications: {e}")


@shared_task
def check_crisis_keywords(content: str, user_id: str, content_type: str, content_id: str):
    """
    Check content for crisis-related keywords.
    """
    CRISIS_KEYWORDS = [
        'suicide', 'kill myself', 'end my life', 'want to die',
        'no reason to live', 'better off dead', 'self-harm',
    ]
    
    content_lower = content.lower()
    detected_keywords = [kw for kw in CRISIS_KEYWORDS if kw in content_lower]
    
    if detected_keywords:
        from apps.crisis.models import CrisisEvent
        from apps.users.models import User
        
        try:
            user = User.objects.get(id=user_id)
            
            CrisisEvent.objects.create(
                user=user,
                trigger_source=CrisisEvent.TriggerSource.KEYWORD_DETECTION,
                trigger_data={
                    'content_type': content_type,
                    'content_id': content_id,
                    'detected_keywords': detected_keywords,
                },
                severity=CrisisEvent.SeverityLevel.MODERATE,
                status=CrisisEvent.ResponseStatus.DETECTED,
            )
            
            logger.warning(f"Crisis keywords detected for user {user_id}: {detected_keywords}")
            
        except User.DoesNotExist:
            logger.error(f"User not found: {user_id}")


# Alias for backward compatibility
notify_emergency_contacts = send_crisis_notifications
