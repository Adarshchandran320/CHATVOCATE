from django.db.models import Q
from rest_framework import generics
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import AllowAny

from .models import IPCSection
from .serializers import IPCSectionSerializer


class IPCSectionPagination(PageNumberPagination):
    """Standard pagination for IPC section listings."""

    page_size = 50
    page_size_query_param = 'page_size'
    max_page_size = 200


class IPCSectionListView(generics.ListAPIView):
    """List IPC sections with exact `?section=` or keyword `?q=` filtering."""

    permission_classes = (AllowAny,)
    serializer_class = IPCSectionSerializer
    pagination_class = IPCSectionPagination

    def get_queryset(self):
        queryset = IPCSection.objects.all()
        section = self.request.query_params.get('section', '').strip()
        if section:
            queryset = queryset.filter(section_number__iexact=section)

        query = self.request.query_params.get('q', '').strip()
        if query:
            queryset = queryset.filter(
                Q(section_number__icontains=query)
                | Q(title__icontains=query)
                | Q(full_text__icontains=query)
            )
        return queryset


class IPCSectionDetailView(generics.RetrieveAPIView):
    """Retrieve a single IPC section by primary key."""

    permission_classes = (AllowAny,)
    serializer_class = IPCSectionSerializer
    queryset = IPCSection.objects.all()
