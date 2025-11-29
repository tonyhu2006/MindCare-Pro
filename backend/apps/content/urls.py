from django.urls import path
from . import views

app_name = 'content'

urlpatterns = [
    path('articles/', views.ArticleListView.as_view(), name='article-list'),
    path('articles/<uuid:pk>/', views.ArticleDetailView.as_view(), name='article-detail'),
    path('audio/', views.AudioContentView.as_view(), name='audio'),
    path('video/', views.VideoContentView.as_view(), name='video'),
    path('tips/', views.DailyTipView.as_view(), name='tips'),
    path('bookmarks/', views.BookmarkView.as_view(), name='bookmarks'),
]
