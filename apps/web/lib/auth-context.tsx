"use client";

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { authApi } from "./api";
import type { User } from "./types";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<string | null>;
  register: (name: string, email: string, password: string) => Promise<string | null>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("kiddicraft-user");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        authApi.getUser(parsed.id)
          .then((u) => setUser(u))
          .catch(() => localStorage.removeItem("kiddicraft-user"));
      } catch {
        localStorage.removeItem("kiddicraft-user");
      }
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<string | null> => {
    try {
      const u = await authApi.login({ email, password });
      setUser(u);
      localStorage.setItem("kiddicraft-user", JSON.stringify(u));
      return null;
    } catch (err: any) {
      return err.message?.includes("401") ? "Invalid email or password" : "Login failed";
    }
  }, []);

  const register = useCallback(async (name: string, email: string, password: string): Promise<string | null> => {
    try {
      const u = await authApi.register({ name, email, password });
      setUser(u);
      localStorage.setItem("kiddicraft-user", JSON.stringify(u));
      return null;
    } catch (err: any) {
      return err.message?.includes("400") ? "Email already registered" : "Registration failed";
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem("kiddicraft-user");
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
