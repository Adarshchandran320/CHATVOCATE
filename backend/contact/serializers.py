from rest_framework import serializers

from .models import ContactMessage


class ContactMessageSerializer(serializers.ModelSerializer):
    """Validate and persist visitor correspondence submissions."""

    name = serializers.CharField(min_length=2, max_length=100, trim_whitespace=True)
    email = serializers.EmailField(max_length=254)
    subject = serializers.CharField(min_length=3, max_length=150, trim_whitespace=True)
    message = serializers.CharField(min_length=10, max_length=2000, trim_whitespace=True)
    website = serializers.CharField(
        required=False,
        allow_blank=True,
        default='',
        write_only=True,
    )

    class Meta:
        model = ContactMessage
        fields = ('name', 'email', 'subject', 'message', 'website')

    def create(self, validated_data):
        validated_data.pop('website', None)
        return ContactMessage.objects.create(**validated_data)
