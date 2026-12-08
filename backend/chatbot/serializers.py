from rest_framework import serializers

from chatbot.models import Conversation, Message


class ChatHistoryItemSerializer(serializers.Serializer):
    """Validate a single guest-supplied conversation turn."""

    role = serializers.ChoiceField(choices=('user', 'assistant'))
    content = serializers.CharField(
        required=True,
        allow_blank=False,
        trim_whitespace=True,
        max_length=2000,
    )


class ChatRequestSerializer(serializers.Serializer):
    """Validate chat request payload for guest and authenticated users."""

    message = serializers.CharField(
        required=True,
        allow_blank=False,
        trim_whitespace=True,
        max_length=1000,
    )
    conversation_id = serializers.IntegerField(
        required=False,
        allow_null=True,
        min_value=1,
    )
    history = serializers.ListField(
        child=ChatHistoryItemSerializer(),
        required=False,
        allow_empty=True,
        max_length=6,
    )


class MessageSerializer(serializers.ModelSerializer):
    """Serialize an individual persisted chat message."""

    class Meta:
        model = Message
        fields = ('id', 'role', 'content', 'sources', 'created_at')


class ConversationListSerializer(serializers.ModelSerializer):
    """Serialize conversation summary metadata for history listings."""

    class Meta:
        model = Conversation
        fields = ('id', 'title', 'created_at', 'updated_at')


class ConversationDetailSerializer(serializers.ModelSerializer):
    """Serialize a conversation together with its chronological messages."""

    messages = MessageSerializer(many=True, read_only=True)

    class Meta:
        model = Conversation
        fields = ('id', 'title', 'created_at', 'updated_at', 'messages')
