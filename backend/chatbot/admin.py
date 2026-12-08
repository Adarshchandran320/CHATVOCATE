from django.contrib import admin

from chatbot.models import Conversation, Message


class MessageInline(admin.TabularInline):
    """Read-only inline view of conversation turns in Django Admin."""

    model = Message
    extra = 0
    readonly_fields = ('role', 'content', 'sources', 'created_at')
    can_delete = False


@admin.register(Conversation)
class ConversationAdmin(admin.ModelAdmin):
    """Admin configuration for saved conversations."""

    list_display = ('id', 'user', 'title', 'created_at', 'updated_at')
    list_filter = ('created_at', 'updated_at')
    search_fields = ('title', 'user__email')
    inlines = (MessageInline,)


@admin.register(Message)
class MessageAdmin(admin.ModelAdmin):
    """Admin configuration for chat messages."""

    list_display = ('id', 'conversation', 'role', 'created_at')
    list_filter = ('role', 'created_at')
    search_fields = ('content', 'conversation__title')
