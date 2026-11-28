import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { setTokens } from "../api/client";
import { useAuth } from "../context/AuthContext";
import * as startupApi from "../api/startup";

export default function OAuthCallback() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return; // StrictMode double-invoke guard — this must run exactly once
    ran.current = true;

    const status = params.get("status");
    const message = params.get("message");

    if (status !== "success") {
      sessionStorage.setItem("oauthError", message || "Sign-in failed. Please try again.");
      navigate("/founder-application", { replace: true });
      return;
    }

    const access = params.get("access");
    const refresh = params.get("refresh");
    if (!access || !refresh) {
      sessionStorage.setItem("oauthError", "Sign-in failed. Please try again.");
      navigate("/founder-application", { replace: true });
      return;
    }

    setTokens({ access, refresh });

    (async () => {
      const user = await refreshUser();
      if (!user) {
        sessionStorage.setItem("oauthError", "Sign-in succeeded but your session could not be loaded. Please try again.");
        navigate("/founder-application", { replace: true });
        return;
      }
      try {
        const startups = await startupApi.listMyStartups(user.id);
        if (startups.length) {
          // Returning founder who already has a startup — no need to restart the wizard.
          navigate("/founder-dashboard", { replace: true });
        } else {
          // New (or incomplete) founder — registration + email verification are already
          // done via the provider, so skip straight to the Profile step.
          sessionStorage.setItem("oauthSkipToStep", "3");
          navigate("/founder-application", { replace: true });
        }
      } catch {
        sessionStorage.setItem("oauthSkipToStep", "3");
        navigate("/founder-application", { replace: true });
      }
    })();
  }, [params, navigate, refreshUser]);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "60vh",
        fontFamily: "inherit",
        fontSize: "15px",
        color: "#555",
      }}
    >
      Signing you in…
    </div>
  );
}
