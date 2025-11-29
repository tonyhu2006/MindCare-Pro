from django.urls import path
from . import views

app_name = 'users'

urlpatterns = [
    path('me/', views.CurrentUserView.as_view(), name='current-user'),
    path('me/profile/', views.UserProfileView.as_view(), name='user-profile'),
    path('me/settings/', views.UserSettingsView.as_view(), name='user-settings'),
    path('me/consents/', views.UserConsentsView.as_view(), name='user-consents'),
]
