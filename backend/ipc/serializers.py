from rest_framework import serializers

from .models import IPCSection


class IPCSectionSerializer(serializers.ModelSerializer):
    """Serializer for IPC section list and detail endpoints."""

    class Meta:
        model = IPCSection
        fields = (
            'id',
            'section_number',
            'title',
            'full_text',
            'page',
            'document_name',
            'updated_at',
        )
        read_only_fields = fields
