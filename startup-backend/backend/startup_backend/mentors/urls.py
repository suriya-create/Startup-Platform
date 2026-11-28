from rest_framework.routers import DefaultRouter
from .views import MentorProfileViewSet, MentorSessionViewSet

router = DefaultRouter()
router.register("profiles", MentorProfileViewSet, basename="mentor-profile")
router.register("sessions", MentorSessionViewSet, basename="mentor-session")
urlpatterns = router.urls
