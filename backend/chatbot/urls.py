from django.urls import path

from .views import ChatView, ConversationHistoryDetailView, ConversationHistoryListView

app_name = 'chatbot'

urlpatterns = [
    path('', ChatView.as_view(), name='chat'),
    path('history/', ConversationHistoryListView.as_view(), name='history-list'),
    path('history/<int:pk>/', ConversationHistoryDetailView.as_view(), name='history-detail'),
]
