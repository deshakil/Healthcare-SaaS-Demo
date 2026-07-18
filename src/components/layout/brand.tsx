import { Activity } from "lucide-react";

import { cn } from "@/lib/utils";

/** The Meridian Health wordmark + logo mark. */
export function Brand({
  collapsed = false,
  className,
}: {
  collapsed?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div className="relative flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/70 text-primary-foreground shadow-soft">
        <Activity className="size-5" strokeWidth={2.5} />
        <span
          aria-hidden
          className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/20"
        />
      </div>
      {!collapsed && (
        <div className="min-w-0 leading-tight">
          <p className="truncate text-[0.95rem] font-semibold tracking-[-0.01em] text-foreground">
            Meridian
          </p>
          <p className="truncate text-[0.7rem] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            Health
          </p>
        </div>
      )}
    </div>
  );
}
