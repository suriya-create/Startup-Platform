from rest_framework import serializers
from .models import Profile


class ProfileSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(source="user.email", read_only=True)
    full_name = serializers.CharField(source="user.full_name", read_only=True)
    role = serializers.CharField(source="user.role", read_only=True)

    class Meta:
        model = Profile
        fields = ["id", "email", "full_name", "role", "headline", "bio", "avatar", "cover_image",
                  "location", "website", "linkedin_url", "github_url", "portfolio_url",
                  "skills", "interests", "experience_years", "is_public", "created_at"]
        read_only_fields = ["id", "created_at"]
