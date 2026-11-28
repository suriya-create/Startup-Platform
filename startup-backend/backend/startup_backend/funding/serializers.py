from rest_framework import serializers
from .models import FundingApplication, FundingProgram


class FundingProgramSerializer(serializers.ModelSerializer):
    class Meta:
        model = FundingProgram
        fields = ["id", "created_by", "name", "funding_type", "description", "amount_min", "amount_max",
                  "industry_focus", "eligible_stages", "country", "deadline", "is_active", "created_at"]
        read_only_fields = ["id", "created_by", "created_at"]


class FundingApplicationSerializer(serializers.ModelSerializer):
    program_name = serializers.CharField(source="program.name", read_only=True)
    startup_name = serializers.CharField(source="startup.name", read_only=True)

    class Meta:
        model = FundingApplication
        fields = ["id", "program", "program_name", "startup", "startup_name", "applicant",
                  "amount_requested", "use_of_funds", "pitch_deck", "status", "created_at"]
        read_only_fields = ["id", "applicant", "created_at"]
