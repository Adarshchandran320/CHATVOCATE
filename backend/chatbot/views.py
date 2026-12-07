from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from rag.llm import LLMProviderError
from rag.rag_pipeline import RAGPipeline

from .serializers import ChatRequestSerializer

_pipeline_instance: RAGPipeline | None = None


def get_rag_pipeline() -> RAGPipeline:
    """Return a reusable RAGPipeline instance so ChromaDB collection stays cached."""
    global _pipeline_instance
    if _pipeline_instance is None:
        _pipeline_instance = RAGPipeline()
    return _pipeline_instance


class ChatView(APIView):
    """Single-turn IPC chat endpoint accessible to guests and authenticated users."""

    permission_classes = (AllowAny,)

    def post(self, request):
        serializer = ChatRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        message = serializer.validated_data['message']
        try:
            result = get_rag_pipeline().run(message)
        except LLMProviderError:
            return Response(
                {'detail': 'The legal assistant is temporarily unavailable. Please try again shortly.'},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        return Response(result, status=status.HTTP_200_OK)
