from django.conf import settings
from django.db import models


def build_conversation_title(message: str, max_length: int = 60) -> str:
    """Create a concise single-line title from the first user message."""
    collapsed = ' '.join((message or '').split())
    if len(collapsed) <= max_length:
        return collapsed
    return f'{collapsed[: max_length - 3].rstrip()}...'


class Conversation(models.Model):
    """Saved multi-turn legal chat session belonging to an authenticated user."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='conversations',
    )
    title = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ('-updated_at', '-id')

    def __str__(self) -> str:
        return f'{self.user_id}: {self.title}'


class Message(models.Model):
    """Individual user or assistant turn inside a saved Conversation."""

    ROLE_USER = 'user'
    ROLE_ASSISTANT = 'assistant'
    ROLE_CHOICES = (
        (ROLE_USER, 'User'),
        (ROLE_ASSISTANT, 'Assistant'),
    )

    conversation = models.ForeignKey(
        Conversation,
        on_delete=models.CASCADE,
        related_name='messages',
    )
    role = models.CharField(max_length=16, choices=ROLE_CHOICES)
    content = models.TextField()
    sources = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ('created_at', 'id')

    def __str__(self) -> str:
        return f'{self.conversation_id} [{self.role}]: {self.content[:40]}'
