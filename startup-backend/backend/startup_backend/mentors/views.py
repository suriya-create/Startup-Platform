from rest_framework import permissions, viewsets
from .models import MentorProfile, MentorSession
from .serializers import MentorProfileSerializer, MentorSessionSerializer


class MentorProfileViewSet(viewsets.ModelViewSet):
    queryset = MentorProfile.objects.select_related("user").filter(is_published=True)
    serializer_class = MentorProfileSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    filterset_fields = ["is_free", "is_verified"]
    search_fields = ["user__full_name"]
    ordering_fields = ["years_experience", "hourly_rate", "created_at"]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class MentorSessionViewSet(viewsets.ModelViewSet):
    serializer_class = MentorSessionSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["status", "mentor"]

    def get_queryset(self):
        user = self.request.user
        return MentorSession.objects.filter(mentee=user) | MentorSession.objects.filter(mentor__user=user)

    def perform_create(self, serializer):
        serializer.save(mentee=self.request.user)
