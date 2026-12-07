from django.contrib import admin

from .models import IPCSection


@admin.register(IPCSection)
class IPCSectionAdmin(admin.ModelAdmin):
    """Admin interface for browsing ingested IPC sections."""

    list_display = ('section_number', 'title', 'page', 'document_name', 'updated_at')
    search_fields = ('section_number', 'title', 'full_text')
    list_filter = ('document_name',)
    ordering = ('page', 'id')
