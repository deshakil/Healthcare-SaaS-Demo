"use client";

import { motion } from "framer-motion";
import { Activity } from "lucide-react";

/** Full-screen branded loader shown while the session is being verified. */
export function AuthLoading({ label = "Verifying your session" }: { label?: string }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-5 bg-background bg-app-radial">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="relative flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary/70 text-primary-foreground shadow-elevated"
      >
        <Activity className="size-7" strokeWidth={2.5} />
        <span className="absolute inset-0 animate-pulse-ring rounded-2xl" />
      </motion.div>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span className="size-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]" />
        <span className="size-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]" />
        <span className="size-1.5 animate-bounce rounded-full bg-primary" />
        <span className="ml-1">{label}</span>
      </div>
    </div>
  );
}
