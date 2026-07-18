"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/components/providers/auth-provider";
import { walkSteps, type WalkStep } from "@/lib/walkthrough-steps";

interface WalkthroughContextValue {
  active: boolean;
  index: number;
  total: number;
  step: WalkStep | null;
  start: () => void;
  stop: () => void;
  next: () => void;
  prev: () => void;
}

const WalkthroughContext = React.createContext<WalkthroughContextValue | null>(null);

export function WalkthroughProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { signInAs } = useAuth();
  const [active, setActive] = React.useState(false);
  const [index, setIndex] = React.useState(0);

  const total = walkSteps.length;
  const step = active ? walkSteps[index] ?? null : null;

  // Apply the current step's side effects: sign in + navigate.
  React.useEffect(() => {
    if (!active) return;
    const s = walkSteps[index];
    if (!s) return;
    if (s.auth) signInAs(s.auth);
    if (s.route && window.location.pathname !== s.route) {
      router.push(s.route);
    }
  }, [active, index, router, signInAs]);

  const start = React.useCallback(() => {
    setIndex(0);
    setActive(true);
  }, []);

  const stop = React.useCallback(() => setActive(false), []);

  const next = React.useCallback(() => {
    setIndex((i) => {
      if (i >= walkSteps.length - 1) {
        setActive(false);
        return i;
      }
      return i + 1;
    });
  }, []);

  const prev = React.useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);

  const value = React.useMemo(
    () => ({ active, index, total, step, start, stop, next, prev }),
    [active, index, total, step, start, stop, next, prev],
  );

  return (
    <WalkthroughContext.Provider value={value}>
      {children}
    </WalkthroughContext.Provider>
  );
}

export function useWalkthrough() {
  const ctx = React.useContext(WalkthroughContext);
  if (!ctx) throw new Error("useWalkthrough must be used within a WalkthroughProvider");
  return ctx;
}
