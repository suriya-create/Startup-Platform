from rest_framework import permissions, viewsets
from .models import Profile
from .serializers import ProfileSerializer


class ProfileViewSet(viewsets.ModelViewSet):
    serializer_class = ProfileSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    filterset_fields = ["user__role", "location"]
    search_fields = ["headline", "bio", "user__full_name"]

    def get_queryset(self):
        qs = Profile.objects.select_related("user")
        return qs.filter(is_public=True) if self.action == "list" else qs

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
