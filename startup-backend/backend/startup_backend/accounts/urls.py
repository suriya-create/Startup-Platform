from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from django.contrib import admin
from django.urls import path
from core.views import home

from .oauth import OAuthCallbackView, OAuthStartView
from .views import (
    ChangePasswordView, DeleteAccountView, LoginView, LogoutView, MeView,
    RegisterView, RequestOTPView, ResetPasswordView, VerifyOTPView,
)

urlpatterns = [
    path("register/", RegisterView.as_view(), name="auth-register"),
    path("login/", LoginView.as_view(), name="auth-login"),
    path("login/refresh/", TokenRefreshView.as_view(), name="auth-login-refresh"),
    path("logout/", LogoutView.as_view(), name="auth-logout"),
    path("me/", MeView.as_view(), name="auth-me"),
    path("password/change/", ChangePasswordView.as_view(), name="auth-password-change"),
    path("password/reset/", ResetPasswordView.as_view(), name="auth-password-reset"),
    path("otp/request/", RequestOTPView.as_view(), name="auth-otp-request"),
    path("otp/verify/", VerifyOTPView.as_view(), name="auth-otp-verify"),
    path("account/delete/", DeleteAccountView.as_view(), name="auth-account-delete"),
    path("oauth/<str:provider>/login/", OAuthStartView.as_view(), name="auth-oauth-start"),
    path("oauth/<str:provider>/callback/", OAuthCallbackView.as_view(), name="auth-oauth-callback"),
    path("admin/", admin.site.urls),
    path("", home, name="home"),
]

