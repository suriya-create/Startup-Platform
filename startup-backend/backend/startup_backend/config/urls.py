from django.contrib import admin
from django.conf import settings
from django.conf.urls.static import static
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularRedocView, SpectacularSwaggerView


urlpatterns = [
    path("admin/", admin.site.urls),

    # Auth
    path("api/auth/", include("accounts.urls")),

    # Core platform modules
    path("api/profiles/", include("profiles.urls")),
    path("api/skills/", include("skills.urls")),
    path("api/startup/", include("startup.urls")),
    path("api/funding/", include("funding.urls")),
    path("api/mentors/", include("mentors.urls")),
    path("api/investors/", include("investors.urls")),
    path("api/community/", include("community.urls")),
    path("api/events/", include("events.urls")),
    path("api/registrations/", include("registrations.urls")),

    # API docs
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
    path("api/redoc/", SpectacularRedocView.as_view(url_name="schema"), name="redoc"),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
