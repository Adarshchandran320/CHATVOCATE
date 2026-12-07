from django.urls import path

from .views import IPCSectionDetailView, IPCSectionListView

app_name = 'ipc'

urlpatterns = [
    path('sections/', IPCSectionListView.as_view(), name='section-list'),
    path('sections/<int:pk>/', IPCSectionDetailView.as_view(), name='section-detail'),
]
