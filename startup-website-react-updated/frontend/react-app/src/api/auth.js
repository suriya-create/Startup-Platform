import { apiRequest, setTokens, clearTokens, getRefreshToken } from "./client";

export async function register({ email, password, confirmPassword, fullName, phoneNumber, role, country }) {
  const data = await apiRequest("/auth/register/", {
    method: "POST",
    auth: false,
    body: {
      email,
      password,
      confirm_password: confirmPassword,
      full_name: fullName,
      phone_number: phoneNumber || "",
      role: role || "community",
      country: country || "",
    },
  });
  setTokens({ access: data.access, refresh: data.refresh });
  // emailSent tells the caller whether the verification OTP actually went out —
  // registration can still succeed even if the email failed to send.
  return { ...data.user, emailSent: data.email_sent !== false };
}

export async function login({ email, password }) {
  const data = await apiRequest("/auth/login/", {
    method: "POST",
    auth: false,
    body: { email, password },
  });
  setTokens({ access: data.access, refresh: data.refresh });
  return data.user;
}

export async function logout() {
  const refresh = getRefreshToken();
  try {
    if (refresh) await apiRequest("/auth/logout/", { method: "POST", body: { refresh } });
  } finally {
    clearTokens();
  }
}

export function me() {
  return apiRequest("/auth/me/");
}

export function updateMe(payload) {
  return apiRequest("/auth/me/", { method: "PATCH", body: payload });
}

export function changePassword({ oldPassword, newPassword }) {
  return apiRequest("/auth/password/change/", {
    method: "POST",
    body: { old_password: oldPassword, new_password: newPassword },
  });
}

export function requestOTP({ email, purpose }) {
  return apiRequest("/auth/otp/request/", { method: "POST", auth: false, body: { email, purpose } });
}

export function verifyOTP({ email, code, purpose }) {
  return apiRequest("/auth/otp/verify/", { method: "POST", auth: false, body: { email, code, purpose } });
}

export function resetPassword({ email, code, newPassword }) {
  return apiRequest("/auth/password/reset/", {
    method: "POST",
    auth: false,
    body: { email, code, new_password: newPassword },
  });
}
