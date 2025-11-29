"""Content Views - Placeholder."""
from rest_framework.views import APIView
from rest_framework.response import Response


class ArticleListView(APIView):
    def get(self, request):
        return Response({'message': 'Articles'})


class ArticleDetailView(APIView):
    def get(self, request, pk):
        return Response({'message': f'Article {pk}'})


class AudioContentView(APIView):
    def get(self, request):
        return Response({'message': 'Audio content'})


class VideoContentView(APIView):
    def get(self, request):
        return Response({'message': 'Video content'})


class DailyTipView(APIView):
    def get(self, request):
        return Response({'message': 'Daily tips'})


class BookmarkView(APIView):
    def get(self, request):
        return Response({'message': 'Bookmarks'})
    
    def post(self, request):
        return Response({'message': 'Add bookmark'})
