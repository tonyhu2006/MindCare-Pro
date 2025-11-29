from django.urls import path
from . import views

app_name = 'collaboration'

urlpatterns = [
    path('relationships/', views.RelationshipListView.as_view(), name='relationship-list'),
    path('relationships/<uuid:pk>/', views.RelationshipDetailView.as_view(), name='relationship-detail'),
    path('relationships/<uuid:pk>/accept/', views.AcceptInvitationView.as_view(), name='accept-invitation'),
    path('invite/', views.InviteCollaboratorView.as_view(), name='invite'),
    path('shared-data/', views.SharedDataView.as_view(), name='shared-data'),
    path('notes/', views.CollaboratorNoteView.as_view(), name='notes'),
    path('treatment-plans/', views.TreatmentPlanView.as_view(), name='treatment-plans'),
    path('messages/', views.MessageView.as_view(), name='messages'),
    path('conversations/', views.ConversationsView.as_view(), name='conversations'),
]
