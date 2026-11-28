from rest_framework.routers import DefaultRouter
from .views import (
    BusinessIdeaViewSet, BusinessPlanViewSet, GrowthPlanViewSet, IdeaCommentViewSet,
    MilestoneViewSet, StartupProfileViewSet, TeamMemberViewSet,
)

router = DefaultRouter()
router.register("startups", StartupProfileViewSet, basename="startup-profile")
router.register("team-members", TeamMemberViewSet, basename="team-member")
router.register("milestones", MilestoneViewSet, basename="milestone")
router.register("business-plans", BusinessPlanViewSet, basename="business-plan")
router.register("growth-plans", GrowthPlanViewSet, basename="growth-plan")
router.register("ideas", BusinessIdeaViewSet, basename="business-idea")
router.register("idea-comments", IdeaCommentViewSet, basename="idea-comment")
urlpatterns = router.urls
