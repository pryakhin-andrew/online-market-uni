"use client";

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authApi, setAuthFailureHandler } from "./api";
import {
  clearAuthTokens,
  getToken,
  saveAuthTokens,
} from "./token";

const AuthContext = createContext(null);

const USER_KEY = "gadgetarium_user";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearAuth = useCallback(() => {
    setToken(null);
    setUser(null);
    clearAuthTokens();
    if (typeof window !== "undefined") {
      localStorage.removeItem(USER_KEY);
    }
  }, []);

  useEffect(() => {
    setAuthFailureHandler(() => {
      setToken(null);
      setUser(null);
      if (typeof window !== "undefined") {
        localStorage.removeItem(USER_KEY);
      }
    });
    return () => setAuthFailureHandler(null);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const frameId = requestAnimationFrame(() => {
      const savedToken = getToken();
      const savedUser = localStorage.getItem(USER_KEY);

      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      }

      if (!savedToken) {
        setLoading(false);
        return;
      }

      authApi
        .me()
        .then((data) => {
          if (cancelled) return;
          const currentUser = data.data || data.user || null;
          setToken(getToken());
          setUser(currentUser);
          localStorage.setItem(USER_KEY, JSON.stringify(currentUser));
        })
        .catch(() => {
          if (cancelled) return;
          clearAuth();
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frameId);
    };
  }, [clearAuth]);

  const saveAuth = (data) => {
    saveAuthTokens({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    });
    setToken(data.accessToken);
    setUser(data.user);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
  };

  const login = useCallback(async (email, password) => {
    const data = await authApi.login({ email, password });
    saveAuth(data);
    return data;
  }, []);

  const register = useCallback(async (name, surname, email, password) => {
    await authApi.register({ name, surname, email, password });
    const loginData = await authApi.login({ email, password });
    saveAuth(loginData);
    return loginData;
  }, []);

  const logout = useCallback(() => {
    clearAuth();
  }, [clearAuth]);

  const updateCurrentUser = useCallback((nextUser) => {
    setUser(nextUser);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateCurrentUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
