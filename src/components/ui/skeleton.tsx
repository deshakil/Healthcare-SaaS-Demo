import { cn } from "@/lib/utils";

/**
 * A shimmering placeholder for loading states. Uses a subtle sheen sweep
 * (see `.skeleton-sheen` in globals.css) rather than a flat pulse.
 */
function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-md bg-muted/70 skeleton-sheen",
        className,
      )}
      {...props}
    />
  );
}

export { Skeleton };
