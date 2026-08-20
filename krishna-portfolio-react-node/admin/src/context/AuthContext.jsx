import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, setUnauthorizedHandler, tokenStore } from "../lib/api.js";
import { useToast } from "./ToastContext.jsx";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | authed | anon
  const toast = useToast();

  const logout = useCallback((message) => {
    tokenStore.clear();
    setAdmin(null);
    setStatus("anon");
    if (message) toast.info(message);
  }, [toast]);

  // Any 401 from any request drops the session rather than leaving the UI in a
  // half-broken authenticated state.
  useEffect(() => {
    setUnauthorizedHandler((message) => logout(message));
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  // Restore the session on first load by validating the stored token.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      if (!tokenStore.get()) {
        setStatus("anon");
        return;
      }
      try {
        const { data } = await api.auth.me();
        if (!cancelled) {
          setAdmin(data);
          setStatus("authed");
        }
      } catch {
        if (!cancelled) {
          tokenStore.clear();
          setStatus("anon");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const { data } = await api.auth.login(credentials);
    tokenStore.set(data.token);
    setAdmin(data.admin);
    setStatus("authed");
    return data.admin;
  }, []);

  const value = useMemo(
    () => ({
      admin,
      status,
      isAuthenticated: status === "authed",
      login,
      logout,
      setAdmin,
      refreshToken: (token) => tokenStore.set(token),
    }),
    [admin, status, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
