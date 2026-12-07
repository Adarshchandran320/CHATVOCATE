import re

from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()
PASSWORD_STRENGTH_RE = re.compile(r'^(?=.*[A-Z])(?=.*\d).{8,}$')


def get_tokens_for_user(user):
    """Issue an access and refresh token pair for the given user."""
    refresh = RefreshToken.for_user(user)
    return {
        'access': str(refresh.access_token),
        'refresh': str(refresh),
    }


class UserProfileSerializer(serializers.ModelSerializer):
    """Read-only representation of an authenticated user's profile."""

    class Meta:
        model = User
        fields = ('id', 'email', 'full_name', 'created_at')
        read_only_fields = fields


class SignupSerializer(serializers.Serializer):
    """Validate registration payload and create a new email-authenticated user."""

    full_name = serializers.CharField(max_length=150)
    email = serializers.EmailField(max_length=255)
    password = serializers.CharField(write_only=True, trim_whitespace=False)
    confirm_password = serializers.CharField(
        write_only=True,
        required=False,
        trim_whitespace=False,
    )

    def validate_full_name(self, value):
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError('Full name is required.')
        return cleaned

    def validate_email(self, value):
        normalized = value.strip().lower()
        if User.objects.filter(email__iexact=normalized).exists():
            raise serializers.ValidationError('An account with this email already exists.')
        return normalized

    def validate_password(self, value):
        if not PASSWORD_STRENGTH_RE.match(value):
            raise serializers.ValidationError(
                'Password must be at least 8 characters and include 1 uppercase letter and 1 number.'
            )
        return value

    def validate(self, attrs):
        confirm = attrs.get('confirm_password')
        if confirm is not None and confirm != attrs['password']:
            raise serializers.ValidationError({'confirm_password': 'Passwords do not match.'})

        candidate = User(email=attrs['email'], full_name=attrs['full_name'])
        try:
            validate_password(attrs['password'], user=candidate)
        except DjangoValidationError as exc:
            raise serializers.ValidationError({'password': list(exc.messages)}) from exc
        return attrs

    def create(self, validated_data):
        validated_data.pop('confirm_password', None)
        return User.objects.create_user(
            email=validated_data['email'],
            full_name=validated_data['full_name'],
            password=validated_data['password'],
        )


class LoginSerializer(serializers.Serializer):
    """Authenticate a user by email and password."""

    email = serializers.EmailField(max_length=255)
    password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate(self, attrs):
        email = attrs['email'].strip().lower()
        password = attrs['password']
        user = authenticate(
            request=self.context.get('request'),
            email=email,
            password=password,
        )
        if user is None:
            raise AuthenticationFailed('Invalid email or password.')
        if not user.is_active:
            raise AuthenticationFailed('This account is inactive.')
        attrs['user'] = user
        return attrs


class LogoutSerializer(serializers.Serializer):
    """Validate and blacklist a JWT refresh token on logout."""

    refresh = serializers.CharField()

    def save(self, **kwargs):
        try:
            token = RefreshToken(self.validated_data['refresh'])
            token.blacklist()
        except TokenError as exc:
            raise serializers.ValidationError({'refresh': 'Token is invalid or expired.'}) from exc
