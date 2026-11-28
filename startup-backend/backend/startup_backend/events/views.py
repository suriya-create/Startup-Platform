from rest_framework import permissions, viewsets
from .models import Event, EventRegistration, GalleryItem
from .serializers import EventRegistrationSerializer, EventSerializer, GalleryItemSerializer


class EventViewSet(viewsets.ModelViewSet):
    queryset = Event.objects.select_related("organizer").prefetch_related("gallery_items").filter(is_published=True)
    serializer_class = EventSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    filterset_fields = ["event_type", "is_online", "city"]
    search_fields = ["title", "description", "city"]
    ordering_fields = ["start_at", "created_at"]

    def perform_create(self, serializer):
        serializer.save(organizer=self.request.user)


class EventRegistrationViewSet(viewsets.ModelViewSet):
    serializer_class = EventRegistrationSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["status", "event", "ticket_type"]

    def get_queryset(self):
        return EventRegistration.objects.filter(attendee=self.request.user).select_related("event")

    def perform_create(self, serializer):
        serializer.save(attendee=self.request.user)


class GalleryItemViewSet(viewsets.ModelViewSet):
    queryset = GalleryItem.objects.select_related("event")
    serializer_class = GalleryItemSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    filterset_fields = ["event"]
