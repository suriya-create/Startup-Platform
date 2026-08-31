from rest_framework import permissions, viewsets
from .models import InvestmentInterest, InvestorMeeting, InvestorProfile
from .serializers import InvestmentInterestSerializer, InvestorMeetingSerializer, InvestorProfileSerializer


class InvestorProfileViewSet(viewsets.ModelViewSet):
    queryset = InvestorProfile.objects.select_related("user")
    serializer_class = InvestorProfileSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    filterset_fields = ["investor_type", "is_kyc_verified"]
    search_fields = ["company_name", "user__full_name"]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class InvestmentInterestViewSet(viewsets.ModelViewSet):
    serializer_class = InvestmentInterestSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["status", "startup", "investor"]

    def get_queryset(self):
        user = self.request.user
        return InvestmentInterest.objects.filter(investor__user=user) | InvestmentInterest.objects.filter(startup__founder=user)


class InvestorMeetingViewSet(viewsets.ModelViewSet):
    queryset = InvestorMeeting.objects.select_related("interest")
    serializer_class = InvestorMeetingSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["interest"]
