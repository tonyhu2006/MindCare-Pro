from django.urls import path
from . import views

app_name = 'analytics'

urlpatterns = [
    path('dashboard/', views.DashboardView.as_view(), name='dashboard'),
    path('trends/', views.TrendsView.as_view(), name='trends'),
    path('milestones/', views.MilestonesView.as_view(), name='milestones'),
    path('goals/', views.GoalsView.as_view(), name='goals'),
    path('reports/', views.ReportsView.as_view(), name='reports'),
    path('insights/', views.InsightsView.as_view(), name='insights'),
]
