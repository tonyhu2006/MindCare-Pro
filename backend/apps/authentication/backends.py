"""
Custom Authentication Backend for MindCare Pro

🎯 遵循第一性原则：通用性和泛化能力
- 支持email或username登录
- 安全的认证流程
"""
from django.contrib.auth.backends import ModelBackend
from django.contrib.auth import get_user_model

User = get_user_model()


class EmailOrUsernameBackend(ModelBackend):
    """
    Custom authentication backend that allows login with email or username.
    """
    
    def authenticate(self, request, username=None, password=None, **kwargs):
        if username is None:
            username = kwargs.get(User.USERNAME_FIELD)
        
        if username is None or password is None:
            return None
        
        # Try to find user by email first, then by username
        try:
            user = User.objects.get(email=username)
        except User.DoesNotExist:
            try:
                user = User.objects.get(username=username)
            except User.DoesNotExist:
                # Run the default password hasher once to reduce timing
                # difference between an existing and a nonexistent user
                User().set_password(password)
                return None
        
        if user.check_password(password) and self.user_can_authenticate(user):
            return user
        
        return None
