from rest_framework import permissions, viewsets
from .models import FundingApplication, FundingProgram
from .serializers import FundingApplicationSerializer, FundingProgramSerializer


class FundingProgramViewSet(viewsets.ModelViewSet):
    queryset = FundingProgram.objects.filter(is_active=True)
    serializer_class = FundingProgramSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    filterset_fields = ["funding_type", "country"]
    search_fields = ["name", "description", "industry_focus"]
    ordering_fields = ["created_at", "deadline", "amount_max"]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class FundingApplicationViewSet(viewsets.ModelViewSet):
    serializer_class = FundingApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["status", "program", "startup"]

    def get_queryset(self):
        return FundingApplication.objects.filter(applicant=self.request.user).select_related("program", "startup")

    def perform_create(self, serializer):
        serializer.save(applicant=self.request.user)
