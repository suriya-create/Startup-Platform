import logging
import secrets
from datetime import timedelta

from django.core.mail import send_mail
from django.utils import timezone
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import EmailOTP, User
from .serializers import (
    ChangePasswordSerializer, CustomTokenObtainPairSerializer, RegisterSerializer,
    RequestOTPSerializer, ResetPasswordSerializer, UserSerializer, VerifyOTPSerializer,
)

logger = logging.getLogger("accounts.otp")

RESEND_COOLDOWN_SECONDS = 60

PURPOSE_LABELS = {
    EmailOTP.Purpose.EMAIL_VERIFY: "Verify Your Founder Account",
    EmailOTP.Purpose.PASSWORD_RESET: "Reset Your Password",
    EmailOTP.Purpose.PHONE_VERIFY: "Verify Your Phone Number",
    EmailOTP.Purpose.LOGIN_2FA: "Your Login Verification Code",
}


def _generate_and_send_otp(user, purpose):
    """Generates a cryptographically secure 6-digit OTP, stores it, and emails it.
    Returns (code, email_sent: bool). Never raises — send failures are caught and
    reported to the caller instead of being silently swallowed."""
    code = f"{secrets.randbelow(1_000_000):06d}"
    EmailOTP.objects.create(user=user, code=code, purpose=purpose, expires_at=timezone.now() + timedelta(minutes=10))

    subject = PURPOSE_LABELS.get(purpose, "Your Startup Verification Code")
    message = (
        f"Hello {user.full_name or ''},\n\n"
        f"Thank you for creating your account on Startup.\n\n"
        f"Your verification code is:\n\n"
        f"    {code}\n\n"
        f"This code will expire in 10 minutes.\n\n"
        f"For your security, do not share this verification code with anyone.\n\n"
        f"If you did not request this code, you can safely ignore this email.\n\n"
        f"Regards,\nStartup Team"
    )
    try:
        send_mail(subject=subject, message=message, from_email=None, recipient_list=[user.email], fail_silently=False)
        return code, True
    except Exception:
        logger.exception("Failed to send OTP email to %s (purpose=%s)", user.email, purpose)
        return code, False


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        _, email_sent = _generate_and_send_otp(user, EmailOTP.Purpose.EMAIL_VERIFY)
        refresh = RefreshToken.for_user(user)
        message = (
            "Account created. Check your email for a verification code."
            if email_sent else
            "Account created, but we could not send the verification email. Please use Resend Code to try again."
        )
        return Response({
            "user": UserSerializer(user).data,
            "access": str(refresh.access_token),
            "refresh": str(refresh),
            "message": message,
            "email_sent": email_sent,
        }, status=status.HTTP_201_CREATED)


class LoginView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer
    permission_classes = [AllowAny]


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            token = RefreshToken(request.data.get("refresh"))
            token.blacklist()
        except Exception:
            return Response({"detail": "Invalid or already-blacklisted token."}, status=400)
        return Response({"detail": "Logged out successfully."}, status=205)


class MeView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = request.user
        if not user.check_password(serializer.validated_data["old_password"]):
            return Response({"old_password": "Incorrect password."}, status=400)
        user.set_password(serializer.validated_data["new_password"])
        user.save(update_fields=["password"])
        return Response({"detail": "Password changed successfully."})


class DeleteAccountView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request):
        user = request.user
        user.is_active = False
        user.save(update_fields=["is_active"])
        return Response({"detail": "Account deactivated."}, status=204)


class RequestOTPView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RequestOTPSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"]
        purpose = serializer.validated_data["purpose"]
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            # Don't reveal whether the account exists.
            return Response({"detail": "If that account exists, a code has been sent."})

        if purpose == EmailOTP.Purpose.EMAIL_VERIFY and user.is_email_verified:
            return Response({"detail": "This email address has already been verified."}, status=400)

        recent = EmailOTP.objects.filter(user=user, purpose=purpose).order_by("-created_at").first()
        if recent and (timezone.now() - recent.created_at).total_seconds() < RESEND_COOLDOWN_SECONDS:
            wait = RESEND_COOLDOWN_SECONDS - int((timezone.now() - recent.created_at).total_seconds())
            return Response({"detail": f"Please wait {wait}s before requesting another code."}, status=429)

        # Invalidate any previous unused codes for this purpose so only the newest one works.
        EmailOTP.objects.filter(user=user, purpose=purpose, is_used=False).update(is_used=True)
        _, email_sent = _generate_and_send_otp(user, purpose)
        if not email_sent:
            return Response({"detail": "We could not send the verification email. Please try again."}, status=502)
        return Response({"detail": "A new verification code has been sent."})


class VerifyOTPView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = VerifyOTPSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        try:
            user = User.objects.get(email=data["email"])
        except User.DoesNotExist:
            return Response({"detail": "Invalid verification code."}, status=400)

        if data["purpose"] == EmailOTP.Purpose.EMAIL_VERIFY and user.is_email_verified:
            return Response({"detail": "This email address has already been verified."})

        otp = EmailOTP.objects.filter(user=user, code=data["code"], purpose=data["purpose"]).order_by("-created_at").first()
        if otp is None:
            return Response({"detail": "Invalid verification code."}, status=400)
        if otp.is_used:
            return Response({"detail": "This code has already been used. Please request a new one."}, status=400)
        if timezone.now() >= otp.expires_at:
            return Response({"detail": "Verification code has expired. Please request a new code."}, status=400)

        otp.is_used = True
        otp.save(update_fields=["is_used"])
        if data["purpose"] == "email_verify":
            user.is_email_verified = True
            user.save(update_fields=["is_email_verified"])
        elif data["purpose"] == "phone_verify":
            user.is_phone_verified = True
            user.save(update_fields=["is_phone_verified"])
        return Response({"detail": "Verified successfully."})


class ResetPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ResetPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        try:
            user = User.objects.get(email=data["email"])
            otp = EmailOTP.objects.filter(user=user, code=data["code"], purpose="password_reset", is_used=False).latest("created_at")
        except (User.DoesNotExist, EmailOTP.DoesNotExist):
            return Response({"detail": "Invalid or expired code."}, status=400)
        if not otp.is_valid():
            return Response({"detail": "Invalid or expired code."}, status=400)
        otp.is_used = True
        otp.save(update_fields=["is_used"])
        user.set_password(data["new_password"])
        user.save(update_fields=["password"])
        return Response({"detail": "Password reset successfully."})
