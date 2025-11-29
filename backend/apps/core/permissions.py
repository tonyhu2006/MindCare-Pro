"""
Role-based permissions for MindCare Pro.

🎯 遵循第一性原则：通用性和泛化能力
- 细粒度权限控制
- 可扩展的权限系统
- 角色层级支持
"""

# Permission definitions
ROLE_PERMISSIONS = {
    'patient': [
        'view_own_data',
        'create_journal',
        'submit_assessment',
        'record_mood',
        'record_sleep',
        'record_activity',
        'start_exercise',
        'complete_exercise',
        'view_progress',
        'manage_safety_plan',
        'manage_emergency_contacts',
        'share_data',
        'export_data',
        'delete_account',
    ],
    'family': [
        'view_shared_data',
        'receive_crisis_alerts',
        'send_messages',
        'view_progress_shared',
    ],
    'therapist': [
        'view_patient_data',
        'add_clinical_notes',
        'create_treatment_plan',
        'update_treatment_plan',
        'view_assessment_history',
        'view_mood_history',
        'view_journal_shared',
        'send_messages',
        'receive_crisis_alerts',
        'flag_crisis',
        'view_progress_reports',
        'assign_exercises',
    ],
    'doctor': [
        'view_patient_data',
        'add_clinical_notes',
        'add_diagnosis',
        'prescribe_medication',
        'create_treatment_plan',
        'update_treatment_plan',
        'view_assessment_history',
        'view_mood_history',
        'send_messages',
        'receive_crisis_alerts',
        'flag_crisis',
        'view_progress_reports',
        'export_clinical_data',
    ],
    'admin': [
        'manage_users',
        'manage_content',
        'manage_exercises',
        'manage_assessments',
        'view_audit_logs',
        'manage_tenant_settings',
        'view_analytics',
        'manage_crisis_resources',
        'impersonate_user',
        'export_system_data',
    ],
}


def has_permission(user, permission: str) -> bool:
    """Check if user has specific permission."""
    if not user or not user.is_authenticated:
        return False
    
    # Superusers have all permissions
    if user.is_superuser:
        return True
    
    return permission in ROLE_PERMISSIONS.get(user.role, [])


def get_user_permissions(user) -> list:
    """Get all permissions for a user."""
    if not user or not user.is_authenticated:
        return []
    
    if user.is_superuser:
        # Return all permissions
        all_permissions = set()
        for perms in ROLE_PERMISSIONS.values():
            all_permissions.update(perms)
        return list(all_permissions)
    
    return ROLE_PERMISSIONS.get(user.role, [])
