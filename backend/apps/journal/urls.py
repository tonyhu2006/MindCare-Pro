from django.urls import path
from . import views

app_name = 'journal'

urlpatterns = [
    path('entries/', views.JournalEntryListView.as_view(), name='entry-list'),
    path('entries/<uuid:pk>/', views.JournalEntryDetailView.as_view(), name='entry-detail'),
    path('prompts/', views.JournalPromptListView.as_view(), name='prompt-list'),
    path('gratitude/', views.GratitudeEntryView.as_view(), name='gratitude'),
    path('streak/', views.JournalStreakView.as_view(), name='streak'),
]
