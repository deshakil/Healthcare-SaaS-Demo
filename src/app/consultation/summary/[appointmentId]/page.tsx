"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";

import { ClinicalSummary } from "@/components/consultation/summary/clinical-summary";
import { SummaryToolbar } from "@/components/consultation/summary/summary-toolbar";
import { useAppointments } from "@/components/providers/appointments-provider";
import { Button } from "@/components/ui/button";
import { resolveConsultationView } from "@/lib/consultation-content";

export default function ConsultationSummaryPage({
  params,
}: {
  params: Promise<{ appointmentId: string }>;
}) {
  const { appointmentId } = React.use(params);
  const { ready, getAppointment } = useAppointments();
  const appt = getAppointment(appointmentId);

  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!appt) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background bg-app-radial p-6 text-center">
        <h1 className="text-lg font-semibold">Summary not found</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          We couldn&apos;t find a consultation summary for this link.
        </p>
        <Button asChild>
          <Link href="/dashboard">
            <ArrowLeft />
            Back to dashboard
          </Link>
        </Button>
      </div>
    );
  }

  const view = resolveConsultationView(appt);

  return (
    <div className="flex min-h-dvh flex-col bg-background bg-app-radial">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-[80rem] items-center gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-primary">
              Consultation summary
            </p>
            <p className="truncate text-sm font-semibold">
              {view.patientName} · {view.doctorShort}
            </p>
          </div>
          <div className="ml-auto">
            <SummaryToolbar view={view} />
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1">
        <div className="mx-auto w-full max-w-[80rem] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <ClinicalSummary data={view} />
        </div>
      </main>
    </div>
  );
}
