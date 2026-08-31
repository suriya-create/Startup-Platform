from rest_framework.routers import DefaultRouter
from .views import InvestmentInterestViewSet, InvestorMeetingViewSet, InvestorProfileViewSet

router = DefaultRouter()
router.register("profiles", InvestorProfileViewSet, basename="investor-profile")
router.register("interests", InvestmentInterestViewSet, basename="investment-interest")
router.register("meetings", InvestorMeetingViewSet, basename="investor-meeting")
urlpatterns = router.urls
