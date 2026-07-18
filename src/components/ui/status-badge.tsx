import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Semantic status tones for clinical contexts. Each tone maps to a soft
 * background + readable foreground + inset ring, with dark-mode variants.
 */
export type StatusTone =
  | "success"
  | "info"
  | "warning"
  | "critical"
  | "neutral"
  | "pending"
  | "accent";

const toneStyles: Record<StatusTone, string> = {
  success:
    "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/25",
  info: "bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-400/25",
  warning:
    "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/25",
  critical:
    "bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-400/25",
  neutral:
    "bg-slate-100 text-slate-600 ring-slate-500/20 dark:bg-slate-400/10 dark:text-slate-300 dark:ring-slate-400/20",
  pending:
    "bg-violet-50 text-violet-700 ring-violet-600/20 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-400/25",
  accent:
    "bg-primary-subtle text-accent-foreground ring-primary/20 dark:ring-primary/30",
};

const dotStyles: Record<StatusTone, string> = {
  success: "bg-emerald-500",
  info: "bg-sky-500",
  warning: "bg-amber-500",
  critical: "bg-rose-500",
  neutral: "bg-slate-400",
  pending: "bg-violet-500",
  accent: "bg-primary",
};

export interface StatusBadgeProps
  extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: StatusTone;
  /** Show a leading status dot. */
  dot?: boolean;
  /** Animate the dot with a soft pulse (e.g. live / critical states). */
  pulse?: boolean;
}

function StatusBadge({
  tone = "neutral",
  dot = true,
  pulse = false,
  className,
  children,
  ...props
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap",
        toneStyles[tone],
        className,
      )}
      {...props}
    >
      {dot && (
        <span className="relative flex size-1.5">
          {pulse && (
            <span
              className={cn(
                "absolute inline-flex size-full animate-ping rounded-full opacity-75",
                dotStyles[tone],
              )}
            />
          )}
          <span
            className={cn(
              "relative inline-flex size-1.5 rounded-full",
              dotStyles[tone],
            )}
          />
        </span>
      )}
      {children}
    </span>
  );
}

/** Common clinical status labels mapped to a tone, for convenience. */
export const clinicalStatusTone: Record<string, StatusTone> = {
  Stable: "success",
  Active: "success",
  Admitted: "info",
  Scheduled: "info",
  "In Progress": "pending",
  Observation: "warning",
  "At Risk": "warning",
  Critical: "critical",
  Urgent: "critical",
  Discharged: "neutral",
  Cancelled: "neutral",
  Completed: "success",
  Pending: "pending",
};

export { StatusBadge };
