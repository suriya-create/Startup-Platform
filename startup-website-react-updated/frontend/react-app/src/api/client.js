export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";

export function getAccessToken() {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken() {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setTokens({ access, refresh }) {
  if (access) localStorage.setItem(ACCESS_TOKEN_KEY, access);
  if (refresh) localStorage.setItem(REFRESH_TOKEN_KEY, refresh);
}

export function clearTokens() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

/**
 * Normalized API error. `data` holds the parsed JSON error body from DRF
 * (field errors, `detail`, etc.) so callers/forms can map it to specific
 * inputs instead of showing a generic message.
 */
export class ApiError extends Error {
  constructor(status, data) {
    const message =
      (data && (data.detail || data.message)) ||
      (typeof data === "string" ? data : "Request failed");
    super(message);
    this.status = status;
    this.data = data;
  }
}

let refreshPromise = null;

async function refreshAccessToken() {
  const refresh = getRefreshToken();
  if (!refresh) throw new ApiError(401, { detail: "No refresh token." });

  // Coalesce concurrent refresh attempts into a single in-flight request.
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE_URL}/auth/login/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
    })
      .then(async (res) => {
        if (!res.ok) throw new ApiError(res.status, await safeJson(res));
        const data = await res.json();
        setTokens({ access: data.access, refresh: data.refresh });
        return data.access;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

async function safeJson(res) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

/**
 * Core request helper used by every api/*.js service module.
 *
 * @param {string} path - path relative to API_BASE_URL, e.g. "/funding/programs/"
 * @param {object} options
 * @param {string} [options.method="GET"]
 * @param {object|FormData} [options.body]
 * @param {boolean} [options.auth=true] - attach the JWT access token if present
 * @param {boolean} [options.retry=true] - internal flag, disables infinite refresh loops
 */
export async function apiRequest(path, options = {}) {
  const { method = "GET", body, auth = true, retry = true } = options;

  const headers = {};
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  if (!isFormData) headers["Content-Type"] = "application/json";

  if (auth) {
    const token = getAccessToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
  });

  if (res.status === 401 && auth && retry && getRefreshToken()) {
    try {
      await refreshAccessToken();
      return apiRequest(path, { ...options, retry: false });
    } catch {
      clearTokens();
      throw new ApiError(401, { detail: "Session expired. Please log in again." });
    }
  }

  if (res.status === 204) return null;

  const data = await safeJson(res);
  if (!res.ok) throw new ApiError(res.status, data);
  return data;
}
