"use client";

import Link from "next/link";
import { Clock, FileText, Video } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import type { Appointment } from "@/components/providers/appointments-provider";

const statusMeta: Record<string, { label: string; tone: StatusTone }> = {
  scheduled: { label: "Scheduled", tone: "info" },
  waiting: { label: "Waiting", tone: "warning" },
  "in-progress": { label: "In progress", tone: "pending" },
  completed: { label: "Completed", tone: "success" },
  cancelled: { label: "Cancelled", tone: "neutral" },
};

function fmtWhen(iso: string, withDate: boolean) {
  const d = new Date(iso);
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  if (!withDate) return time;
  return `${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })} · ${time}`;
}

export function AppointmentCard({
  appointment,
  showDate = false,
}: {
  appointment: Appointment;
  showDate?: boolean;
}) {
  const meta = statusMeta[appointment.status] ?? statusMeta.scheduled;
  const isCompleted = appointment.status === "completed";
  const isWaiting = appointment.status === "waiting";

  return (
    <div className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/40">
      <div className="hidden w-14 shrink-0 text-center sm:block">
        <p className="font-mono text-sm font-semibold tabular-nums">{appointment.time}</p>
      </div>
      <Avatar className="size-10 shrink-0">
        <AvatarFallback>{appointment.patientInitials}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-medium">{appointment.patientName}</p>
          <StatusBadge tone={meta.tone} dot={isWaiting} pulse={isWaiting} className="hidden sm:inline-flex">
            {meta.label}
          </StatusBadge>
        </div>
        <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-muted-foreground">
          <Clock className="size-3" />
          {fmtWhen(appointment.dateISO, showDate)} · {appointment.reason}
        </p>
      </div>

      {isCompleted ? (
        <Button variant="outline" size="sm" asChild>
          <Link href={`/consultation/summary/${appointment.id}`}>
            <FileText />
            <span className="hidden sm:inline">Summary</span>
          </Link>
        </Button>
      ) : (
        <Button size="sm" variant={isWaiting ? "default" : "subtle"} asChild>
          <Link href={`/consultation/${appointment.id}`}>
            <Video />
            {isWaiting ? "Join now" : "Join"}
          </Link>
        </Button>
      )}
    </div>
  );
}
