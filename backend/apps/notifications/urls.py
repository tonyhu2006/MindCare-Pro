from django.urls import path
from . import views

app_name = 'notifications'

urlpatterns = [
    path('', views.NotificationListView.as_view(), name='notification-list'),
    path('unread-count/', views.UnreadCountView.as_view(), name='unread-count'),
    path('mark-read/', views.MarkReadView.as_view(), name='mark-read'),
    path('settings/', views.NotificationSettingsView.as_view(), name='settings'),
    path('reminders/', views.ReminderView.as_view(), name='reminders'),
    path('reminders/<uuid:pk>/', views.ReminderDetailView.as_view(), name='reminder-detail'),
    path('push-tokens/', views.PushTokenView.as_view(), name='push-tokens'),
]
