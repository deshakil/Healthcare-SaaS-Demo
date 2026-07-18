"use client";

import { motion } from "framer-motion";
import { AudioLines, Sparkles } from "lucide-react";

/**
 * A stylized, non-interactive mock of the live consultation transcription
 * screen, used in the marketing hero. Built from primitives so it reads as
 * "the app" without shipping the real workspace.
 */
export function AppPreview() {
  const turns = [
    { who: "Dr. Moreau", role: "doctor", text: "What brings you in today?" },
    {
      who: "Priya Nair",
      role: "patient",
      text: "I've had chest tightness and shortness of breath this week.",
    },
    {
      who: "Dr. Moreau",
      role: "doctor",
      text: "Does it come on with exertion, or also at rest?",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
      className="relative overflow-hidden rounded-2xl border border-border/70 bg-card shadow-elevated"
    >
      {/* window bar */}
      <div className="flex items-center gap-2 border-b border-border/70 bg-muted/40 px-4 py-3">
        <span className="size-3 rounded-full bg-rose-400/80" />
        <span className="size-3 rounded-full bg-amber-400/80" />
        <span className="size-3 rounded-full bg-emerald-400/80" />
        <div className="ml-3 flex h-6 flex-1 items-center gap-2 rounded-md bg-card px-2 text-[0.6875rem] text-muted-foreground">
          app.meridian.health/consultation
        </div>
      </div>

      <div className="p-4">
        {/* header: patient + recording */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-full bg-sky-500/15 text-[0.625rem] font-semibold text-sky-600 dark:text-sky-400">
              PN
            </div>
            <div>
              <div className="text-xs font-semibold">Priya Nair</div>
              <div className="text-[0.625rem] text-muted-foreground">
                Cardiology consultation
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-border/70 bg-card px-2.5 py-1">
            <span className="relative flex size-2">
              <motion.span
                className="absolute inline-flex size-full rounded-full bg-rose-500"
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 1.4, repeat: Infinity }}
              />
              <span className="relative inline-flex size-2 rounded-full bg-rose-500" />
            </span>
            <span className="text-[0.625rem] font-semibold text-rose-600 dark:text-rose-400">
              REC
            </span>
            <span className="font-mono text-[0.625rem] font-semibold tabular-nums text-muted-foreground">
              04:12
            </span>
          </div>
        </div>

        {/* live transcription label */}
        <div className="mt-4 flex items-center gap-1.5 text-[0.6875rem] font-medium text-primary">
          <AudioLines className="size-3.5" />
          Live transcription
        </div>

        {/* transcript bubbles */}
        <div className="mt-2.5 space-y-2.5">
          {turns.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.5, duration: 0.4 }}
              className="flex flex-col gap-1"
            >
              <span className="flex items-center gap-1.5 text-[0.625rem] font-semibold text-muted-foreground">
                <span
                  className={`size-1.5 rounded-full ${
                    t.role === "doctor" ? "bg-primary" : "bg-sky-500"
                  }`}
                />
                {t.who}
              </span>
              <p
                className={`rounded-lg border px-3 py-2 text-xs leading-relaxed ${
                  t.role === "doctor"
                    ? "border-primary/15 bg-primary-subtle/60"
                    : "border-border/70 bg-muted/70"
                }`}
              >
                {t.text}
                {i === turns.length - 1 && (
                  <motion.span
                    className="ml-0.5 inline-block h-3 w-0.5 translate-y-0.5 bg-primary"
                    animate={{ opacity: [1, 0] }}
                    transition={{ duration: 0.7, repeat: Infinity }}
                  />
                )}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* floating AI summary chip */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 1.6 }}
        className="absolute -bottom-3 -right-2 hidden w-52 rounded-xl border border-border/70 bg-popover p-3 shadow-popover sm:block"
      >
        <div className="flex items-center gap-1.5 text-[0.6875rem] font-semibold text-primary">
          <Sparkles className="size-3.5" />
          AI summary generated
        </div>
        <div className="mt-2 space-y-1.5">
          <div className="h-1.5 w-full rounded-full bg-muted-foreground/25" />
          <div className="h-1.5 w-4/5 rounded-full bg-muted-foreground/25" />
          <div className="h-1.5 w-2/3 rounded-full bg-muted-foreground/25" />
        </div>
      </motion.div>
    </motion.div>
  );
}
