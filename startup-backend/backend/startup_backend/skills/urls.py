from rest_framework.routers import DefaultRouter
from .views import JobApplicationViewSet, JobPostingViewSet, ReviewViewSet, SkillCategoryViewSet

router = DefaultRouter()
router.register("categories", SkillCategoryViewSet, basename="skill-category")
router.register("jobs", JobPostingViewSet, basename="job-posting")
router.register("applications", JobApplicationViewSet, basename="job-application")
router.register("reviews", ReviewViewSet, basename="review")
urlpatterns = router.urls
