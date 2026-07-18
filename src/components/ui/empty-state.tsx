"use client";

import * as React from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export interface EmptyStateProps
  extends Omit<HTMLMotionProps<"div">, "title"> {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  secondaryAction?: React.ReactNode;
}

/**
 * A polished, centered empty state with a haloed icon. Use inside cards,
 * tables, or full sections when there's no data to show yet.
 */
function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  secondaryAction,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        "flex flex-col items-center justify-center px-6 py-14 text-center",
        className,
      )}
      {...props}
    >
      {Icon && (
        <div className="relative mb-5">
          <div
            aria-hidden
            className="absolute inset-0 -m-3 rounded-2xl bg-primary/10 blur-xl"
          />
          <div className="relative flex size-14 items-center justify-center rounded-2xl border border-border/70 bg-card shadow-soft">
            <Icon className="size-6 text-primary" strokeWidth={1.75} />
          </div>
        </div>
      )}
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
      {(action || secondaryAction) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          {action}
          {secondaryAction}
        </div>
      )}
    </motion.div>
  );
}

export { EmptyState };
