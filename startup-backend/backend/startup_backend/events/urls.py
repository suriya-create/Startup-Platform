from rest_framework.routers import DefaultRouter
from .views import EventRegistrationViewSet, EventViewSet, GalleryItemViewSet

router = DefaultRouter()
router.register("events", EventViewSet, basename="event")
router.register("registrations", EventRegistrationViewSet, basename="event-registration")
router.register("gallery", GalleryItemViewSet, basename="gallery-item")
urlpatterns = router.urls
