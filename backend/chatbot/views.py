from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.exceptions import ValidationError
from rest_framework.generics import ListAPIView
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from chatbot.models import Conversation, Message, build_conversation_title
from config.throttling import GuestChatThrottle, UserChatThrottle
from rag.llm import LLMProviderError
from rag.rag_pipeline import RAGPipeline

from .serializers import (
    ChatRequestSerializer,
    ConversationDetailSerializer,
    ConversationListSerializer,
)

_pipeline_instance: RAGPipeline | None = None


def get_rag_pipeline() -> RAGPipeline:
    """Return a reusable RAGPipeline instance so ChromaDB collection stays cached."""
    global _pipeline_instance
    if _pipeline_instance is None:
        _pipeline_instance = RAGPipeline()
    return _pipeline_instance


class ConversationPagination(PageNumberPagination):
    """Paginate conversation history at 20 conversations per page."""

    page_size = 20


class ChatView(APIView):
    """Multi-turn IPC chat endpoint for guests and authenticated users."""

    permission_classes = (AllowAny,)
    throttle_classes = (GuestChatThrottle, UserChatThrottle)

    def get_throttles(self):
        if self.request.user and self.request.user.is_authenticated:
            return [UserChatThrottle()]
        return [GuestChatThrottle()]

    def post(self, request):
        serializer = ChatRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        message = serializer.validated_data['message']
        conversation_id = serializer.validated_data.get('conversation_id')
        is_authenticated = bool(request.user and request.user.is_authenticated)

        if not is_authenticated:
            if conversation_id is not None:
                raise ValidationError({'conversation_id': ['Guests cannot specify a conversation_id.']})
            history = serializer.validated_data.get('history') or []
            try:
                result = get_rag_pipeline().run(message, history=history)
            except LLMProviderError:
                return Response(
                    {'detail': 'The legal assistant is temporarily unavailable. Please try again shortly.'},
                    status=status.HTTP_503_SERVICE_UNAVAILABLE,
                )
            return Response(result, status=status.HTTP_200_OK)

        conversation = None
        db_history: list[dict[str, str]] = []
        if conversation_id is not None:
            conversation = get_object_or_404(Conversation, pk=conversation_id, user=request.user)
            recent_messages = list(conversation.messages.order_by('-created_at', '-id')[:6])
            db_history = [
                {'role': msg.role, 'content': msg.content}
                for msg in reversed(recent_messages)
            ]

        try:
            result = get_rag_pipeline().run(message, history=db_history)
        except LLMProviderError:
            return Response(
                {'detail': 'The legal assistant is temporarily unavailable. Please try again shortly.'},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        with transaction.atomic():
            if conversation is None:
                conversation = Conversation.objects.create(
                    user=request.user,
                    title=build_conversation_title(message),
                )
            Message.objects.create(
                conversation=conversation,
                role=Message.ROLE_USER,
                content=message,
                sources=[],
            )
            Message.objects.create(
                conversation=conversation,
                role=Message.ROLE_ASSISTANT,
                content=result['answer'],
                sources=result['sources'],
            )
            conversation.save(update_fields=['updated_at'])

        return Response(
            {
                'answer': result['answer'],
                'sources': result['sources'],
                'conversation_id': conversation.id,
            },
            status=status.HTTP_200_OK,
        )


class ConversationHistoryListView(ListAPIView):
    """List authenticated user's saved conversations ordered by most recently updated."""

    permission_classes = (IsAuthenticated,)
    serializer_class = ConversationListSerializer
    pagination_class = ConversationPagination

    def get_queryset(self):
        return Conversation.objects.filter(user=self.request.user).order_by('-updated_at', '-id')


class ConversationHistoryDetailView(APIView):
    """Retrieve or delete a single conversation owned by the authenticated user."""

    permission_classes = (IsAuthenticated,)

    def get(self, request, pk: int):
        conversation = get_object_or_404(
            Conversation.objects.prefetch_related('messages'),
            pk=pk,
            user=request.user,
        )
        serializer = ConversationDetailSerializer(conversation)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def delete(self, request, pk: int):
        conversation = get_object_or_404(Conversation, pk=pk, user=request.user)
        conversation.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
