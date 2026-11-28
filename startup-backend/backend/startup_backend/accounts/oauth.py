from urllib.parse import urlencode

import requests
from django.conf import settings
from django.core.signing import BadSignature, SignatureExpired, TimestampSigner
from django.shortcuts import redirect
from rest_framework.permissions import AllowAny
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import SocialAccount, User

signer = TimestampSigner()


def _callback_url(provider):
    return f"{settings.BACKEND_URL}/api/auth/oauth/{provider}/callback/"


def _frontend_redirect(success, **params):
    params["status"] = "success" if success else "error"
    return redirect(f"{settings.FRONTEND_URL}/oauth-callback?{urlencode(params)}")


class OAuthStartView(APIView):
    """GET /api/auth/oauth/<provider>/login/ — redirects the browser to the
    provider's real consent screen. This is a full navigation by design (OAuth
    requires leaving the SPA), not an accidental page reload."""

    permission_classes = [AllowAny]

    def get(self, request, provider):
        config = settings.OAUTH_PROVIDERS.get(provider)
        if not config:
            return _frontend_redirect(False, message="Unknown sign-in provider.")
        if not config["client_id"]:
            return _frontend_redirect(
                False, message=f"{provider.capitalize()} sign-in is not configured on this server yet."
            )

        state = signer.sign(provider)
        params = {
            "client_id": config["client_id"],
            "redirect_uri": _callback_url(provider),
            "scope": config["scope"],
            "state": state,
            "response_type": "code",
        }
        if provider == "google":
            params["access_type"] = "online"
            params["prompt"] = "select_account"
        return redirect(f"{config['authorize_url']}?{urlencode(params)}")


class OAuthCallbackView(APIView):
    """GET /api/auth/oauth/<provider>/callback/ — the provider redirects here
    with ?code=&state=. Validates state, exchanges the code server-side (secret
    never touches the browser), fetches the verified identity, finds/links/creates
    the user, issues JWT, and redirects back to the SPA with the tokens."""

    permission_classes = [AllowAny]

    def get(self, request, provider):
        config = settings.OAUTH_PROVIDERS.get(provider)
        if not config:
            return _frontend_redirect(False, message="Unknown sign-in provider.")

        if request.GET.get("error"):
            return _frontend_redirect(False, message=f"{provider.capitalize()} sign-in was cancelled.")

        code = request.GET.get("code")
        state = request.GET.get("state")
        if not code or not state:
            return _frontend_redirect(False, message="Missing authorization response.")

        try:
            unsigned = signer.unsign(state, max_age=600)
            if unsigned != provider:
                raise BadSignature("provider mismatch")
        except (BadSignature, SignatureExpired):
            return _frontend_redirect(False, message="Your sign-in request expired. Please try again.")

        try:
            identity = self._exchange_and_fetch(provider, config, code)
        except requests.RequestException:
            return _frontend_redirect(
                False, message=f"Could not reach {provider.capitalize()}. Please try again."
            )
        except Exception:
            return _frontend_redirect(
                False, message=f"Could not complete {provider.capitalize()} sign-in. Please try again."
            )

        if identity is None:
            return _frontend_redirect(
                False, message=f"Could not retrieve your {provider.capitalize()} account details."
            )

        provider_user_id, email, email_verified, full_name = identity
        if not email:
            return _frontend_redirect(
                False,
                message=(
                    f"Your {provider.capitalize()} account has no verified email we can use. "
                    f"Please add/verify an email on {provider.capitalize()} and try again."
                ),
            )

        user, created = self._find_or_create_user(provider, provider_user_id, email, email_verified, full_name)
        refresh = RefreshToken.for_user(user)
        return _frontend_redirect(
            True,
            access=str(refresh.access_token),
            refresh=str(refresh),
            new_user="1" if created else "0",
        )

    def _exchange_and_fetch(self, provider, config, code):
        token_resp = requests.post(
            config["token_url"],
            data={
                "client_id": config["client_id"],
                "client_secret": config["client_secret"],
                "code": code,
                "redirect_uri": _callback_url(provider),
                "grant_type": "authorization_code",
            },
            headers={"Accept": "application/json"},
            timeout=10,
        )
        token_resp.raise_for_status()
        access_token = token_resp.json().get("access_token")
        if not access_token:
            return None

        if provider in ("google", "linkedin"):
            userinfo = requests.get(
                config["userinfo_url"], headers={"Authorization": f"Bearer {access_token}"}, timeout=10
            ).json()
            return (
                userinfo.get("sub"),
                userinfo.get("email"),
                bool(userinfo.get("email_verified")),
                userinfo.get("name") or userinfo.get("given_name") or "",
            )

        if provider == "github":
            headers = {"Authorization": f"Bearer {access_token}", "Accept": "application/vnd.github+json"}
            userinfo = requests.get(config["userinfo_url"], headers=headers, timeout=10).json()
            provider_user_id = str(userinfo.get("id"))
            full_name = userinfo.get("name") or userinfo.get("login") or ""
            email = userinfo.get("email")
            email_verified = bool(email)  # a public profile email here is already verified by GitHub
            if not email:
                # Primary email is private — GitHub still exposes it via /user/emails
                # for a verified, authenticated user with the user:email scope.
                emails = requests.get("https://api.github.com/user/emails", headers=headers, timeout=10).json()
                primary = next((e for e in emails if e.get("primary") and e.get("verified")), None) or next(
                    (e for e in emails if e.get("verified")), None
                )
                if primary:
                    email, email_verified = primary["email"], True
            return provider_user_id, email, email_verified, full_name

        return None

    def _find_or_create_user(self, provider, provider_user_id, email, email_verified, full_name):
        existing_social = SocialAccount.objects.filter(
            provider=provider, provider_user_id=provider_user_id
        ).select_related("user").first()
        if existing_social:
            return existing_social.user, False

        email = email.lower()
        user = User.objects.filter(email=email).first()
        created = False
        if user is None:
            # New account — this page defaults new sign-ups to the founder role,
            # matching the email/password registration path on this same screen.
            user = User.objects.create(
                email=email, full_name=full_name or email.split("@")[0],
                role="founder", is_email_verified=email_verified,
            )
            user.set_unusable_password()
            user.save(update_fields=["password"])
            created = True
        elif email_verified and not user.is_email_verified:
            # Linking a verified provider identity onto an existing account —
            # preserves all of that user's existing application data.
            user.is_email_verified = True
            user.save(update_fields=["is_email_verified"])

        SocialAccount.objects.create(
            user=user, provider=provider, provider_user_id=provider_user_id, provider_email=email
        )
        return user, created
