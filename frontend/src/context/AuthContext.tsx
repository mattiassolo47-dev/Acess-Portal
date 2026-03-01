"use client";

import {
  createContext,
  startTransition,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode
} from "react";

import { apiRequest } from "@/lib/api";
import {
  clearAccessToken,
  getAuthUser,
  getRefreshDelay,
  setAccessToken,
  setRefreshHandler
} from "@/lib/auth";
import type { AuthUser, LoginResponse, RegisterResponse } from "@/lib/types";

type AuthContextValue = {
  user: AuthUser | null;
  accessToken: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<string | null>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function useAuthState() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessTokenState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const applyToken = useCallback((token: string | null) => {
    setAccessToken(token);
    setAccessTokenState(token);

    if (!token) {
      setUser(null);
      return;
    }

    setUser(getAuthUser(token));
  }, []);

  const refreshToken = useCallback(async () => {
    try {
      const data = await apiRequest<LoginResponse>("/api/auth/refresh", {
        method: "POST",
        retryOn401: false
      });
      applyToken(data.access_token);
      return data.access_token;
    } catch {
      applyToken(null);
      return null;
    }
  }, [applyToken]);

  const login = useCallback(async (email: string, password: string) => {
    const data = await apiRequest<LoginResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
    applyToken(data.access_token);
  }, [applyToken]);

  const register = useCallback(async (email: string, password: string) => {
    await apiRequest<RegisterResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
    await login(email, password);
  }, [login]);

  const logout = useCallback(async () => {
    try {
      await apiRequest<{ message: string }>("/api/auth/logout", {
        method: "POST",
        retryOn401: false
      });
    } catch {}

    clearAccessToken();
    applyToken(null);
  }, [applyToken]);

  useEffect(() => {
    setRefreshHandler(refreshToken);
    return () => setRefreshHandler(null);
  }, [refreshToken]);

  useEffect(() => {
    let mounted = true;

    void refreshToken().finally(() => {
      if (mounted) {
        setIsLoading(false);
      }
    });

    return () => {
      mounted = false;
    };
  }, [refreshToken]);

  useEffect(() => {
    if (!accessToken) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      startTransition(() => {
        void refreshToken();
      });
    }, getRefreshDelay(accessToken));

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [accessToken, refreshToken]);

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isLoading,
        login,
        register,
        logout,
        refreshToken
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useAuthState();
}
