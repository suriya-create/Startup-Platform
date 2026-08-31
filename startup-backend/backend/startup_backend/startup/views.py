from rest_framework import permissions, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import BusinessIdea, BusinessPlan, GrowthPlan, IdeaComment, Milestone, StartupProfile, TeamMember
from .serializers import (
    BusinessIdeaSerializer, BusinessPlanSerializer, GrowthPlanSerializer, IdeaCommentSerializer,
    MilestoneSerializer, StartupProfileSerializer, TeamMemberSerializer,
)


class StartupProfileViewSet(viewsets.ModelViewSet):
    queryset = StartupProfile.objects.select_related("founder").prefetch_related("team_members", "milestones")
    serializer_class = StartupProfileSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    filterset_fields = ["stage", "industry"]
    search_fields = ["name", "industry", "headquarters"]
    ordering_fields = ["created_at", "team_size"]

    def perform_create(self, serializer):
        serializer.save(founder=self.request.user)


class TeamMemberViewSet(viewsets.ModelViewSet):
    queryset = TeamMember.objects.select_related("startup")
    serializer_class = TeamMemberSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["startup"]


class MilestoneViewSet(viewsets.ModelViewSet):
    queryset = Milestone.objects.select_related("startup")
    serializer_class = MilestoneSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["startup", "is_completed"]


class BusinessPlanViewSet(viewsets.ModelViewSet):
    queryset = BusinessPlan.objects.select_related("startup")
    serializer_class = BusinessPlanSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["startup", "is_submitted"]


class GrowthPlanViewSet(viewsets.ModelViewSet):
    queryset = GrowthPlan.objects.select_related("startup")
    serializer_class = GrowthPlanSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["startup"]


class BusinessIdeaViewSet(viewsets.ModelViewSet):
    queryset = BusinessIdea.objects.select_related("founder").prefetch_related("likes", "comments")
    serializer_class = BusinessIdeaSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    filterset_fields = ["category", "industry", "is_growth_idea"]
    search_fields = ["title", "description"]
    ordering_fields = ["created_at"]

    def perform_create(self, serializer):
        serializer.save(founder=self.request.user)

    @action(detail=True, methods=["post"])
    def like(self, request, pk=None):
        idea = self.get_object()
        if idea.likes.filter(id=request.user.id).exists():
            idea.likes.remove(request.user)
            liked = False
        else:
            idea.likes.add(request.user)
            liked = True
        return Response({"liked": liked, "like_count": idea.likes.count()})


class IdeaCommentViewSet(viewsets.ModelViewSet):
    queryset = IdeaComment.objects.select_related("author", "idea")
    serializer_class = IdeaCommentSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["idea"]

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)
