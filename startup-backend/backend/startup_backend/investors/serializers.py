from rest_framework import serializers
from .models import InvestmentInterest, InvestorMeeting, InvestorProfile


class InvestorProfileSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(source="user.full_name", read_only=True)
    email = serializers.EmailField(source="user.email", read_only=True)

    class Meta:
        model = InvestorProfile
        fields = ["id", "user", "full_name", "email", "investor_type", "company_name",
                  "preferred_industries", "preferred_stages", "investment_range_min",
                  "investment_range_max", "years_experience", "is_kyc_verified", "created_at"]
        read_only_fields = ["id", "user", "is_kyc_verified", "created_at"]


class InvestorMeetingSerializer(serializers.ModelSerializer):
    class Meta:
        model = InvestorMeeting
        fields = ["id", "interest", "scheduled_at", "meeting_type", "notes", "created_at"]
        read_only_fields = ["id", "created_at"]


class InvestmentInterestSerializer(serializers.ModelSerializer):
    investor_name = serializers.CharField(source="investor.user.full_name", read_only=True)
    startup_name = serializers.CharField(source="startup.name", read_only=True)
    meetings = InvestorMeetingSerializer(many=True, read_only=True)

    class Meta:
        model = InvestmentInterest
        fields = ["id", "investor", "investor_name", "startup", "startup_name",
                  "amount_offered", "message", "status", "meetings", "created_at"]
        read_only_fields = ["id", "created_at"]
