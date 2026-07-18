import {
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Users,
  type LucideIcon,
} from "lucide-react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface DoctorStats {
  today: number;
  waiting: number;
  upcoming: number;
  completed: number;
}

export function DashboardStatsRow({ stats }: { stats: DoctorStats }) {
  const tiles: { label: string; value: number; hint: string; icon: LucideIcon; highlight?: boolean }[] = [
    { label: "Today's appointments", value: stats.today, hint: "on your schedule", icon: CalendarCheck },
    {
      label: "Patients waiting",
      value: stats.waiting,
      hint: stats.waiting > 0 ? "ready to be seen" : "none right now",
      icon: Users,
      highlight: stats.waiting > 0,
    },
    { label: "Upcoming", value: stats.upcoming, hint: "in the days ahead", icon: CalendarClock },
    { label: "Completed", value: stats.completed, hint: "transcribed & summarized", icon: CheckCircle2 },
  ];

  return (
    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {tiles.map((t) => (
        <Card
          key={t.label}
          className={cn(
            "p-5",
            t.highlight && "border-amber-300/70 bg-amber-50/50 dark:border-amber-500/30 dark:bg-amber-500/5",
          )}
        >
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">{t.label}</p>
            <span
              className={cn(
                "flex size-9 items-center justify-center rounded-lg",
                t.highlight
                  ? "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
                  : "bg-primary-subtle text-primary",
              )}
            >
              <t.icon className="size-[1.05rem]" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-semibold tabular-nums tracking-[-0.02em]">{t.value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{t.hint}</p>
        </Card>
      ))}
    </section>
  );
}
