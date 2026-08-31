from rest_framework import serializers
from .models import BusinessIdea, BusinessPlan, GrowthPlan, IdeaComment, Milestone, StartupProfile, TeamMember


class TeamMemberSerializer(serializers.ModelSerializer):
    class Meta:
        model = TeamMember
        fields = ["id", "startup", "name", "position", "skills", "linkedin_url"]
        read_only_fields = ["id"]


class MilestoneSerializer(serializers.ModelSerializer):
    class Meta:
        model = Milestone
        fields = ["id", "startup", "title", "description", "target_date", "is_completed"]
        read_only_fields = ["id"]


class BusinessPlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = BusinessPlan
        fields = ["id", "startup", "vision", "mission", "problem_statement", "solution", "target_market",
                  "business_model", "revenue_model", "competitor_analysis", "marketing_strategy",
                  "funding_needed", "is_submitted", "created_at"]
        read_only_fields = ["id", "created_at"]


class GrowthPlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = GrowthPlan
        fields = ["id", "startup", "current_revenue", "growth_objectives", "expansion_strategy",
                  "hiring_requirements", "revenue_targets", "investment_required", "growth_roadmap", "created_at"]
        read_only_fields = ["id", "created_at"]


class StartupProfileSerializer(serializers.ModelSerializer):
    founder_name = serializers.CharField(source="founder.full_name", read_only=True)
    team_members = TeamMemberSerializer(many=True, read_only=True)
    milestones = MilestoneSerializer(many=True, read_only=True)

    class Meta:
        model = StartupProfile
        fields = ["id", "founder", "founder_name", "name", "logo", "industry", "business_category", "stage",
                  "website", "founded_year", "team_size", "headquarters", "pitch_deck", "is_published",
                  "team_members", "milestones", "created_at"]
        read_only_fields = ["id", "founder", "created_at"]


class IdeaCommentSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source="author.full_name", read_only=True)

    class Meta:
        model = IdeaComment
        fields = ["id", "idea", "author", "author_name", "content", "created_at"]
        read_only_fields = ["id", "author", "created_at"]


class BusinessIdeaSerializer(serializers.ModelSerializer):
    founder_name = serializers.CharField(source="founder.full_name", read_only=True)
    like_count = serializers.IntegerField(source="likes.count", read_only=True)
    comment_count = serializers.IntegerField(source="comments.count", read_only=True)
    is_liked = serializers.SerializerMethodField()

    class Meta:
        model = BusinessIdea
        fields = ["id", "founder", "founder_name", "title", "description", "category", "industry",
                  "image", "is_growth_idea", "like_count", "comment_count", "is_liked", "created_at"]
        read_only_fields = ["id", "founder", "created_at"]

    def get_is_liked(self, obj):
        request = self.context.get("request")
        return bool(request and request.user.is_authenticated and obj.likes.filter(id=request.user.id).exists())
