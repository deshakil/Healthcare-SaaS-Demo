"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Calendar, CheckCircle2, Clock, Sparkles, Stethoscope, Video } from "lucide-react";

import { useAppointments } from "@/components/providers/appointments-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getDoctor } from "@/lib/doctors";

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}
function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

export default function AppointmentConfirmationPage({
  params,
}: {
  params: Promise<{ appointmentId: string }>;
}) {
  const { appointmentId } = React.use(params);
  const { ready, getAppointment } = useAppointments();
  const appt = getAppointment(appointmentId);
  const doctor = appt ? getDoctor(appt.doctorId) : undefined;

  if (!ready) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md items-center justify-center px-4">
        <p className="text-sm text-muted-foreground">Loading your appointment…</p>
      </div>
    );
  }

  if (!appt || !doctor) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="text-lg font-semibold">Appointment not found</h1>
        <p className="text-sm text-muted-foreground">
          We couldn&apos;t find that appointment. Try booking again.
        </p>
        <Button asChild>
          <Link href="/doctors">Find a doctor</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-12 sm:px-6 lg:py-16">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="text-center"
      >
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
          <CheckCircle2 className="size-8" />
        </div>
        <h1 className="mt-5 text-2xl font-semibold tracking-[-0.02em]">
          Appointment confirmed
        </h1>
        <p className="mt-2 text-muted-foreground">
          Your online consultation is booked. A confirmation has been sent to{" "}
          <span className="font-medium text-foreground">{appt.patientEmail}</span>.
        </p>
      </motion.div>

      <Card className="mt-8 overflow-hidden">
        <div className="flex items-center gap-3 border-b border-border/70 bg-muted/30 p-5">
          <span
            className="flex size-12 shrink-0 items-center justify-center rounded-2xl text-base font-semibold text-white"
            style={{ backgroundColor: doctor.avatarColor }}
            aria-hidden
          >
            {doctor.initials}
          </span>
          <div>
            <p className="text-sm font-semibold">{doctor.fullName}</p>
            <p className="text-xs text-primary">{doctor.specialty}</p>
          </div>
        </div>

        <dl className="divide-y divide-border/70">
          {[
            [Calendar, "Date", fmtDate(appt.dateISO)],
            [Clock, "Time", fmtTime(appt.dateISO)],
            [Video, "Format", "Online video consultation"],
            [Stethoscope, "Reason", appt.reason],
          ].map(([Icon, k, v]) => {
            const LucideIcon = Icon as typeof Calendar;
            return (
              <div key={k as string} className="flex items-center gap-3 px-5 py-3.5 text-sm">
                <LucideIcon className="size-4 shrink-0 text-muted-foreground" />
                <span className="w-16 shrink-0 text-muted-foreground">{k as string}</span>
                <span className="min-w-0 flex-1 font-medium">{v as string}</span>
              </div>
            );
          })}
        </dl>
      </Card>

      <div className="mt-6 flex items-start gap-2.5 rounded-xl bg-primary-subtle/50 p-4 text-sm text-muted-foreground">
        <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
        <p>
          At your scheduled time, sign in to your patient portal and join the
          waiting room. Your consultation will be transcribed live and summarized
          automatically.
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button size="lg" className="flex-1" asChild>
          <Link href="/portal">
            Go to my dashboard
            <ArrowRight />
          </Link>
        </Button>
        <Button size="lg" variant="outline" className="flex-1" asChild>
          <Link href="/doctors">Browse more doctors</Link>
        </Button>
      </div>
    </div>
  );
}
