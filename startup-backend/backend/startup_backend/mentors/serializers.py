from django.db.models import Avg
from rest_framework import serializers
from .models import MentorProfile, MentorSession


class MentorProfileSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(source="user.full_name", read_only=True)
    email = serializers.EmailField(source="user.email", read_only=True)
    average_rating = serializers.SerializerMethodField()

    class Meta:
        model = MentorProfile
        fields = ["id", "user", "full_name", "email", "expertise", "industries", "session_types",
                  "availability", "years_experience", "hourly_rate", "is_free", "is_verified",
                  "is_published", "average_rating", "created_at"]
        read_only_fields = ["id", "user", "is_verified", "created_at"]

    def get_average_rating(self, obj):
        from skills.models import Review
        agg = Review.objects.filter(reviewee=obj.user).aggregate(avg=Avg("rating"))
        return round(agg["avg"], 2) if agg["avg"] else None


class MentorSessionSerializer(serializers.ModelSerializer):
    mentor_name = serializers.CharField(source="mentor.user.full_name", read_only=True)
    mentee_name = serializers.CharField(source="mentee.full_name", read_only=True)

    class Meta:
        model = MentorSession
        fields = ["id", "mentor", "mentor_name", "mentee", "mentee_name", "session_type",
                  "scheduled_at", "duration_minutes", "topic", "meeting_link", "status", "created_at"]
        read_only_fields = ["id", "mentee", "created_at"]
