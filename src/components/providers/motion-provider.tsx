"use client";

import { MotionConfig } from "framer-motion";

/**
 * Respects the user's "reduce motion" OS preference across all Framer Motion
 * animations in the app (accessibility).
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
