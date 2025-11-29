from django.urls import path
from . import views

app_name = 'interventions'

urlpatterns = [
    path('', views.InterventionListView.as_view(), name='intervention-list'),
    path('modules/', views.TherapyModuleListView.as_view(), name='module-list'),
    path('modules/<uuid:pk>/', views.TherapyModuleDetailView.as_view(), name='module-detail'),
    path('exercises/', views.ExerciseListView.as_view(), name='exercise-list'),
    path('exercises/<uuid:pk>/', views.ExerciseDetailView.as_view(), name='exercise-detail'),
    path('exercises/<uuid:pk>/start/', views.ExerciseStartView.as_view(), name='exercise-start'),
    path('sessions/<uuid:pk>/complete/', views.ExerciseCompleteView.as_view(), name='session-complete'),
    path('thought-records/', views.ThoughtRecordView.as_view(), name='thought-records'),
    path('meditation/', views.MeditationSessionView.as_view(), name='meditation'),
    path('history/', views.InterventionHistoryView.as_view(), name='intervention-history'),
]
