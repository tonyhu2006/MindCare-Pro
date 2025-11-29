from django.urls import path
from . import views

app_name = 'crisis'

urlpatterns = [
    path('alert/', views.CrisisAlertView.as_view(), name='alert'),
    path('status/', views.CrisisStatusView.as_view(), name='status'),
    path('resources/', views.CrisisResourceView.as_view(), name='resources'),
    path('safety-plan/', views.SafetyPlanView.as_view(), name='safety-plan'),
    path('contacts/', views.EmergencyContactView.as_view(), name='contacts'),
    path('contacts/<uuid:pk>/', views.EmergencyContactDetailView.as_view(), name='contact-detail'),
    path('events/', views.CrisisEventView.as_view(), name='events'),
    path('events/<uuid:pk>/resolve/', views.ResolveCrisisView.as_view(), name='resolve-crisis'),
]
