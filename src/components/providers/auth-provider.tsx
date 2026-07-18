"use client";

import * as React from "react";

import { demoAccount, findUserByEmail, type MockUser, type Role } from "@/lib/auth/mock-users";

const STORAGE_KEY = "meridian:session";

export interface Session {
  id: string;
  role: Role;
  name: string;
  email: string;
  initials: string;
  title: string;
}

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

interface LoginArgs {
  email: string;
  password: string;
  role: Role;
  remember: boolean;
}

interface AuthResult {
  ok: boolean;
  error?: string;
  user?: MockUser;
}

interface AuthContextValue {
  status: AuthStatus;
  session: Session | null;
  login: (args: LoginArgs) => Promise<AuthResult>;
  logout: () => void;
  /** Instantly sign in as a demo account (used by the guided walkthrough). */
  signInAs: (role: Role) => void;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function toSession(user: MockUser): Session {
  return {
    id: user.id,
    role: user.role,
    name: user.name,
    email: user.email,
    initials: user.initials,
    title: user.title,
  };
}

function readStoredSession(): Session | null {
  if (typeof window === "undefined") return null;
  const raw =
    window.localStorage.getItem(STORAGE_KEY) ??
    window.sessionStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Session;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = React.useState<AuthStatus>("loading");
  const [session, setSession] = React.useState<Session | null>(null);

  // Hydrate the session from storage after mount.
  React.useEffect(() => {
    const stored = readStoredSession();
    setSession(stored);
    setStatus(stored ? "authenticated" : "unauthenticated");
  }, []);

  const login = React.useCallback(
    async ({ email, password, role, remember }: LoginArgs): Promise<AuthResult> => {
      // Simulate a network round-trip so the UI shows a real loading state.
      await sleep(950 + Math.random() * 500);

      const user = findUserByEmail(email);

      if (!user || user.password !== password) {
        return { ok: false, error: "Incorrect email or password. Please try again." };
      }
      if (user.role !== role) {
        const correct = user.role === "doctor" ? "Provider" : "Patient";
        return {
          ok: false,
          error: `This is a ${user.role} account — switch to the ${correct} tab to sign in.`,
        };
      }

      const nextSession = toSession(user);
      const store = remember ? window.localStorage : window.sessionStorage;
      const other = remember ? window.sessionStorage : window.localStorage;
      store.setItem(STORAGE_KEY, JSON.stringify(nextSession));
      other.removeItem(STORAGE_KEY);

      setSession(nextSession);
      setStatus("authenticated");
      return { ok: true, user };
    },
    [],
  );

  const logout = React.useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    window.sessionStorage.removeItem(STORAGE_KEY);
    setSession(null);
    setStatus("unauthenticated");
  }, []);

  const signInAs = React.useCallback((role: Role) => {
    const next = toSession(demoAccount(role));
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.localStorage.removeItem(STORAGE_KEY);
    setSession(next);
    setStatus("authenticated");
  }, []);

  const value = React.useMemo(
    () => ({ status, session, login, logout, signInAs }),
    [status, session, login, logout, signInAs],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
