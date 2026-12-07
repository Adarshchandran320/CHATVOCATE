from django.db import models


class IPCSection(models.Model):
    """Authoritative relational record for a parsed Indian Penal Code section."""

    section_number = models.CharField(max_length=20, unique=True, db_index=True)
    title = models.CharField(max_length=500)
    full_text = models.TextField()
    page = models.PositiveIntegerField()
    document_name = models.CharField(max_length=255, default='ipc.pdf')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['page', 'id']

    def __str__(self):
        return f'Section {self.section_number}: {self.title}'
