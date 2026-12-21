import React, { createContext, useContext, useEffect, useState } from "react";
import { authApi } from "@/lib/api/shop";
import { AUTH_EXPIRED_EVENT } from "@/lib/api/client";
import { useQueryClient } from "@tanstack/react-query";

type AuthUser = { name: string; email: string; role: "admin" | "staff" | "customer" | string };

type AuthContextType = {
  user: AuthUser | null;
  token: string | null;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const TOKEN_KEY = "sole_token";
const USER_KEY = "sole_user";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState<AuthUser | null>(() => {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try { return JSON.parse(raw) as AuthUser; } catch { return null; }
  });

  useEffect(() => {
    if (token) localStorage.setItem(TOKEN_KEY, token); else localStorage.removeItem(TOKEN_KEY);
  }, [token]);

  // Drop the session whenever the API rejects our token (expired, user removed, secret rotated).
  useEffect(() => {
    const onExpired = () => {
      setToken(null);
      setUser(null);
    };
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  }, []);

  // Re-validate a stored token once on load and refresh the cached profile (e.g. role changes).
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    authApi
      .me()
      .then((me) => me && setUser({ name: me.name, email: me.email, role: me.role }))
      .catch(() => { /* a 401 is handled by the AUTH_EXPIRED_EVENT listener; keep session on network errors */ });
  }, []);
  useEffect(() => {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user)); else localStorage.removeItem(USER_KEY);
  }, [user]);

  const login = async (email: string, password: string) => {
    const res = await authApi.login(email, password);
    const nextUser = { name: res.name, email: res.email, role: res.role };
    setToken(res.access_token);
    setUser(nextUser);
    return nextUser;
  };

  const register = async (name: string, email: string, password: string) => {
    await authApi.register(name, email, password);
    await login(email, password);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    // Don't leak one user's cached orders/dashboard into the next session.
    queryClient.removeQueries({ queryKey: ["orders"] });
    queryClient.removeQueries({ queryKey: ["my-orders"] });
    queryClient.removeQueries({ queryKey: ["dashboard"] });
  };

  return <AuthContext.Provider value={{ user, token, login, register, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
