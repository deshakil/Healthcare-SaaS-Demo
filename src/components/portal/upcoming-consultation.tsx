"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Clock, Sparkles, Stethoscope, Video } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import type { Appointment } from "@/components/providers/appointments-provider";
import { getDoctor } from "@/lib/doctors";

const statusLabel: Record<string, { label: string; tone: StatusTone }> = {
  scheduled: { label: "Scheduled", tone: "info" },
  waiting: { label: "In waiting room", tone: "warning" },
  "in-progress": { label: "In progress", tone: "pending" },
};

function countdown(iso: string) {
  const now = new Date();
  const d = new Date(iso);
  const days = Math.round(
    (new Date(d.toDateString()).getTime() - new Date(now.toDateString()).getTime()) / 86_400_000,
  );
  if (days <= 0) return "Today";
  if (days === 1) return "Tomorrow";
  return `In ${days} days`;
}

export function UpcomingConsultation({ appointment }: { appointment: Appointment }) {
  const router = useRouter();
  const doctor = getDoctor(appointment.doctorId);
  const date = new Date(appointment.dateISO);
  const meta = statusLabel[appointment.status] ?? statusLabel.scheduled;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="h-full"
    >
      <Card data-tour="join-waiting" className="relative h-full overflow-hidden">
        <div aria-hidden className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent" />
        <div className="relative flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
          <div className="flex shrink-0 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary/70 px-5 py-4 text-primary-foreground shadow-soft">
            <span className="text-xs font-medium uppercase tracking-wide">
              {date.toLocaleDateString("en-US", { weekday: "short" })}
            </span>
            <span className="text-3xl font-semibold leading-none tabular-nums">{date.getDate()}</span>
            <span className="text-xs">{date.toLocaleDateString("en-US", { month: "short" })}</span>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge tone={meta.tone} dot={false}>{countdown(appointment.dateISO)}</StatusBadge>
              <StatusBadge tone={meta.tone}>{meta.label}</StatusBadge>
            </div>
            <h3 className="mt-2 text-lg font-semibold tracking-[-0.01em]">
              Consultation with {doctor?.shortName ?? "your doctor"}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Stethoscope className="size-3.5" />
                {doctor?.specialty ?? "Consultation"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5" />
                {date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Video className="size-3.5" />
                Online video
              </span>
            </div>
            {appointment.reason && (
              <p className="mt-2 text-sm text-muted-foreground">
                Reason: <span className="text-foreground">{appointment.reason}</span>
              </p>
            )}
            <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-primary">
              <Sparkles className="size-3.5" />
              This visit will be transcribed live and summarized by AI.
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-2 sm:w-44">
            <Button size="lg" onClick={() => router.push(`/consultation/${appointment.id}/waiting`)}>
              <Video />
              Join waiting room
            </Button>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
