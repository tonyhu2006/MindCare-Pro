from django.urls import path
from . import views

app_name = 'assessments'

urlpatterns = [
    path('', views.AssessmentListView.as_view(), name='assessment-list'),
    # Static paths must come before dynamic paths to avoid conflicts
    path('history/', views.AssessmentHistoryView.as_view(), name='assessment-history'),
    path('trends/', views.AssessmentTrendsView.as_view(), name='assessment-trends'),
    # Comprehensive assessment sessions
    path('comprehensive-sessions/', views.ComprehensiveSessionListView.as_view(), name='comprehensive-session-list'),
    path('comprehensive-sessions/<uuid:session_id>/', views.ComprehensiveSessionDetailView.as_view(), name='comprehensive-session-detail'),
    # Worry Pathway specific endpoint
    path('worry-pathway/submit/', views.WorryPathwaySubmitView.as_view(), name='worry-pathway-submit'),
    # Dynamic paths
    path('<str:assessment_type>/', views.AssessmentDetailView.as_view(), name='assessment-detail'),
    path('<str:assessment_type>/submit/', views.AssessmentSubmitView.as_view(), name='assessment-submit'),
]
