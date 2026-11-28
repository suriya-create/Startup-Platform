import { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import * as authApi from "../api/auth";
import * as fundingApi from "../api/funding";
import * as startupApi from "../api/startup";
import * as profilesApi from "../api/profiles";
import { getAccessToken, clearTokens, API_BASE_URL } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadUser = useCallback(async () => {
    if (!getAccessToken()) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const me = await authApi.me();
      setUser(me);
      return me;
    } catch {
      clearTokens();
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = useCallback(async (email, password) => {
    const loggedInUser = await authApi.login({ email, password });
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const register = useCallback(async (payload) => {
    const newUser = await authApi.register(payload);
    setUser(newUser);
    return newUser;
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      loading,
      login,
      register,
      logout,
      refreshUser: loadUser,
    }),
    [user, loading, login, register, logout, loadUser]
  );

  // Bridge for the legacy vanilla-JS page scripts (public/scripts/pages/*.js),
  // which are plain <script src> tags outside the React module graph and can't
  // `import` these modules directly. They call window.AppAPI.* instead.
  useEffect(() => {
    window.AppAPI = {
      auth: { ...authApi, getUser: () => user, isAuthenticated: () => !!user, login, register, logout },
      funding: fundingApi,
      startup: startupApi,
      profiles: profilesApi,
      // Client-side navigation for the legacy page scripts — use this instead of
      // window.location.href so route changes don't force a full page reload.
      navigate: (path) => navigate(path),
      apiBaseUrl: API_BASE_URL,
    };
  }, [user, login, register, logout, navigate]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
