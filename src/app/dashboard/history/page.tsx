"use client";

import * as React from "react";
import { FileText, Search } from "lucide-react";

import { AppointmentCard } from "@/components/dashboard/appointment-card";
import { PageHeader } from "@/components/layout/page-header";
import { useAppointments } from "@/components/providers/appointments-provider";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/components/providers/auth-provider";
import { DEMO_DOCTOR_ID } from "@/lib/auth/mock-users";

export default function DoctorHistoryPage() {
  const { ready, doctorAppointments } = useAppointments();
  const { session } = useAuth();
  const [query, setQuery] = React.useState("");

  const doctorId = session?.id ?? DEMO_DOCTOR_ID;

  const completed = React.useMemo(() => {
    if (!ready) return [];
    const rows = doctorAppointments(doctorId)
      .filter((a) => a.status === "completed")
      .sort((a, b) => +new Date(b.dateISO) - +new Date(a.dateISO));
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((a) => `${a.patientName} ${a.reason}`.toLowerCase().includes(q));
  }, [ready, doctorAppointments, doctorId, query]);

  return (
    <div className="space-y-6 lg:space-y-8">
      <PageHeader
        eyebrow="Consultation history"
        title="Past consultations"
        description="Every completed consultation, with its live transcript and AI summary."
      />

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by patient or reason…"
          className="h-11 w-full rounded-xl border border-input bg-card pl-10 pr-4 text-sm shadow-xs transition-colors placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/12"
        />
      </div>

      {!ready ? (
        <Skeleton className="h-[360px] rounded-xl" />
      ) : (
        <Card data-tour="history-list" className="overflow-hidden">
          <div className="border-b border-border/70 px-4 py-3">
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">{completed.length}</span>{" "}
              {completed.length === 1 ? "consultation" : "consultations"}
            </p>
          </div>
          {completed.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No consultations found"
              description="Try a different search term to find a past consultation."
            />
          ) : (
            <ul className="divide-y divide-border/70">
              {completed.map((a) => (
                <li key={a.id}>
                  <AppointmentCard appointment={a} showDate />
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </div>
  );
}
