"use client";

import * as React from "react";
import { Search } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { ConsultationList } from "@/components/portal/consultation-list";
import { useAppointments } from "@/components/providers/appointments-provider";
import { Skeleton } from "@/components/ui/skeleton";
import { getDoctor } from "@/lib/doctors";

export default function PatientHistoryPage() {
  const { ready, patientAppointments } = useAppointments();
  const [query, setQuery] = React.useState("");

  const completed = React.useMemo(() => {
    if (!ready) return [];
    const rows = patientAppointments()
      .filter((a) => a.status === "completed")
      .sort((a, b) => +new Date(b.dateISO) - +new Date(a.dateISO));
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((a) => {
      const doctor = getDoctor(a.doctorId);
      return `${doctor?.fullName ?? ""} ${doctor?.specialty ?? ""} ${a.reason}`
        .toLowerCase()
        .includes(q);
    });
  }, [ready, patientAppointments, query]);

  return (
    <div className="space-y-6 lg:space-y-8">
      <PageHeader
        eyebrow="Consultation history"
        title="Your past consultations"
        description="Every consultation you've had, with its transcript and AI summary."
      />

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by doctor, specialty, or reason…"
          className="h-11 w-full rounded-xl border border-input bg-card pl-10 pr-4 text-sm shadow-xs transition-colors placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/12"
        />
      </div>

      {!ready ? (
        <Skeleton className="h-[360px] rounded-xl" />
      ) : (
        <ConsultationList
          appointments={completed}
          title="All consultations"
          description={`${completed.length} ${completed.length === 1 ? "consultation" : "consultations"} on record.`}
        />
      )}
    </div>
  );
}
