"use client";

import * as React from "react";
import Link from "next/link";
import { CalendarDays, FileText } from "lucide-react";

import { useAuth } from "@/components/providers/auth-provider";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";

function shortName(name: string) {
  const parts = name.split(" ");
  return parts[0] === "Dr." ? `Dr. ${parts[parts.length - 1]}` : parts[0];
}

export function DashboardHeader({ department }: { department: string }) {
  const { session } = useAuth();
  const [today, setToday] = React.useState("");

  React.useEffect(() => {
    setToday(
      new Date().toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
      }),
    );
  }, []);

  const name = shortName(session?.name ?? "Dr. Moreau");

  return (
    <PageHeader
      eyebrow={`${department} · Online consultations`}
      title={`Welcome back, ${name}`}
      description="Join patients who are waiting, review today's schedule, and revisit past AI summaries."
      actions={
        <>
          <span className="hidden h-10 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-medium text-muted-foreground shadow-xs sm:inline-flex">
            <CalendarDays className="size-4" />
            <span className="tabular-nums">{today || "Today"}</span>
          </span>
          <Button asChild>
            <Link href="/dashboard/history">
              <FileText />
              Consultation history
            </Link>
          </Button>
        </>
      }
    />
  );
}
