from rest_framework import serializers


class ChatRequestSerializer(serializers.Serializer):
    """Validate single-turn chat question input."""

    message = serializers.CharField(
        required=True,
        allow_blank=False,
        trim_whitespace=True,
        max_length=1000,
    )
