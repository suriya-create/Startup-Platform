from django.urls import path

from . import views as v

urlpatterns = [
    path("me/", v.MyRegistrationView.as_view(), name="registration-me"),
    path("me/start/", v.StartView.as_view(), name="registration-start"),
    path("me/steps/<slug:key>/", v.StepView.as_view(), name="registration-step"),
    path("me/details/", v.DetailsView.as_view(), name="registration-details"),
    path("me/submit/", v.SubmitView.as_view(), name="registration-submit"),
    path("me/documents/", v.DocumentsView.as_view(), name="registration-documents"),
    path("me/documents/<uuid:pk>/", v.DocumentDetailView.as_view(), name="registration-document"),
    path("me/documents/<uuid:pk>/download/", v.DocumentDownloadView.as_view(), name="registration-document-download"),
    path("admin/<uuid:pk>/status/", v.ReviewStatusView.as_view(), name="registration-review"),
]
