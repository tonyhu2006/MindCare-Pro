"""
User signals for automatic profile creation and audit logging.
"""
from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import User, UserProfile


@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    """Create UserProfile when a new patient user is created."""
    if created and instance.role == User.Role.PATIENT:
        UserProfile.objects.create(user=instance)


@receiver(post_save, sender=User)
def save_user_profile(sender, instance, **kwargs):
    """Save UserProfile when user is saved."""
    if instance.role == User.Role.PATIENT and hasattr(instance, 'profile'):
        instance.profile.save()
