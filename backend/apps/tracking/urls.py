from django.urls import path
from . import views

app_name = 'tracking'

urlpatterns = [
    path('mood/', views.MoodRecordView.as_view(), name='mood-record'),
    path('sleep/', views.SleepRecordView.as_view(), name='sleep-record'),
    path('physical/', views.PhysicalSymptomView.as_view(), name='physical-symptom'),
    path('activity/', views.ActivityRecordView.as_view(), name='activity-record'),
    path('checkin/', views.DailyCheckInView.as_view(), name='daily-checkin'),
    path('history/', views.TrackingHistoryView.as_view(), name='tracking-history'),
    path('analytics/', views.TrackingAnalyticsView.as_view(), name='tracking-analytics'),
]
