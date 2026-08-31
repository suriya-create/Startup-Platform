from rest_framework.routers import DefaultRouter
from .views import FundingApplicationViewSet, FundingProgramViewSet

router = DefaultRouter()
router.register("programs", FundingProgramViewSet, basename="funding-program")
router.register("applications", FundingApplicationViewSet, basename="funding-application")
urlpatterns = router.urls
