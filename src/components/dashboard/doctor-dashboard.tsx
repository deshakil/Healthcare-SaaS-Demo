"use client";

import * as React from "react";
import Link from "next/link";
import { CalendarClock, CalendarX, Search, Users, Video } from "lucide-react";

import { AppointmentCard } from "@/components/dashboard/appointment-card";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { DashboardStatsRow } from "@/components/dashboard/dashboard-stats";
import { useAppointments, type Appointment } from "@/components/providers/appointments-provider";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getDoctor } from "@/lib/doctors";
import { DEMO_DOCTOR_ID } from "@/lib/auth/mock-users";

function isToday(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  return d.toDateString() === now.toDateString();
}

const ACTIVE = new Set(["scheduled", "waiting", "in-progress"]);

export function DoctorDashboard() {
  const { ready, doctorAppointments } = useAppointments();
  const { session } = useAuth();
  const [query, setQuery] = React.useState("");

  const doctorId = session?.id ?? DEMO_DOCTOR_ID;
  const doctor = getDoctor(doctorId);

  if (!ready) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-64" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[116px] rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-[360px] rounded-xl" />
      </div>
    );
  }

  const appts = doctorAppointments(doctorId);
  const byTime = (a: Appointment, b: Appointment) => +new Date(a.dateISO) - +new Date(b.dateISO);

  const waiting = appts
    .filter((a) => a.status === "waiting" || a.status === "in-progress")
    .sort(byTime);
  const today = appts
    .filter((a) => ACTIVE.has(a.status) && isToday(a.dateISO))
    .sort(byTime);
  const upcoming = appts
    .filter((a) => a.status === "scheduled" && !isToday(a.dateISO) && +new Date(a.dateISO) > Date.now())
    .sort(byTime);
  const completed = appts
    .filter((a) => a.status === "completed")
    .sort((a, b) => +new Date(b.dateISO) - +new Date(a.dateISO));

  const stats = {
    today: today.length,
    waiting: waiting.length,
    upcoming: upcoming.length,
    completed: completed.length,
  };

  const q = query.trim().toLowerCase();
  const searchResults = q
    ? appts
        .filter((a) => `${a.patientName} ${a.reason}`.toLowerCase().includes(q))
        .sort((a, b) => +new Date(b.dateISO) - +new Date(a.dateISO))
    : [];

  return (
    <div className="space-y-6 lg:space-y-8">
      <DashboardHeader department={doctor?.specialty ?? "Consultations"} />

      <DashboardStatsRow stats={stats} />

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search appointments by patient or reason…"
          className="h-11 w-full rounded-xl border border-input bg-card pl-10 pr-4 text-sm shadow-xs transition-colors placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/12"
        />
      </div>

      {q ? (
        <Card className="overflow-hidden">
          <CardHeader className="border-b border-border/70 pb-4">
            <CardTitle>
              {searchResults.length} {searchResults.length === 1 ? "result" : "results"} for “{query}”
            </CardTitle>
          </CardHeader>
          {searchResults.length === 0 ? (
            <div className="flex flex-col items-center gap-2 p-10 text-center">
              <CalendarX className="size-6 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">No appointments match your search.</p>
            </div>
          ) : (
            <ul className="divide-y divide-border/70">
              {searchResults.map((a) => (
                <li key={a.id}>
                  <AppointmentCard appointment={a} showDate />
                </li>
              ))}
            </ul>
          )}
        </Card>
      ) : (
        <>
          {/* Patients waiting */}
          {waiting.length > 0 && (
            <Card data-tour="patients-waiting" className="overflow-hidden border-amber-300/70 dark:border-amber-500/30">
              <CardHeader className="flex-row items-center justify-between space-y-0 border-b border-border/70 bg-amber-50/50 pb-4 dark:bg-amber-500/5">
                <div className="flex items-center gap-2">
                  <Users className="size-4 text-amber-600 dark:text-amber-400" />
                  <CardTitle>Patients waiting</CardTitle>
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                    {waiting.length}
                  </span>
                </div>
                <Button size="sm" asChild>
                  <Link href={`/consultation/${waiting[0].id}`}>
                    <Video />
                    Join next
                  </Link>
                </Button>
              </CardHeader>
              <ul className="divide-y divide-border/70">
                {waiting.map((a) => (
                  <li key={a.id}>
                    <AppointmentCard appointment={a} />
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <section className="grid gap-6 lg:grid-cols-2">
            {/* Today */}
            <Card className="flex h-full flex-col overflow-hidden">
              <CardHeader className="flex-row items-center justify-between space-y-0 border-b border-border/70 pb-4">
                <div className="flex items-center gap-2">
                  <CardTitle>Today&apos;s appointments</CardTitle>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                    {today.length}
                  </span>
                </div>
              </CardHeader>
              {today.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
                  <CalendarClock className="size-6 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">No appointments today.</p>
                </div>
              ) : (
                <ul className="divide-y divide-border/70">
                  {today.map((a) => (
                    <li key={a.id}>
                      <AppointmentCard appointment={a} />
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            {/* Upcoming */}
            <Card className="flex h-full flex-col overflow-hidden">
              <CardHeader className="border-b border-border/70 pb-4">
                <CardTitle>Upcoming appointments</CardTitle>
              </CardHeader>
              {upcoming.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
                  <CalendarClock className="size-6 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">Nothing scheduled ahead.</p>
                </div>
              ) : (
                <ul className="divide-y divide-border/70">
                  {upcoming.slice(0, 8).map((a) => (
                    <li key={a.id}>
                      <AppointmentCard appointment={a} showDate />
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </section>

          {/* Recent completed */}
          <Card className="overflow-hidden">
            <CardHeader className="flex-row items-center justify-between space-y-0 border-b border-border/70 pb-4">
              <CardTitle>Recent consultations</CardTitle>
              <Button variant="ghost" size="sm" asChild className="text-primary">
                <Link href="/dashboard/history">View all</Link>
              </Button>
            </CardHeader>
            {completed.length === 0 ? (
              <div className="flex flex-col items-center gap-2 p-10 text-center">
                <CalendarClock className="size-6 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">No completed consultations yet.</p>
              </div>
            ) : (
              <ul className="divide-y divide-border/70">
                {completed.slice(0, 6).map((a) => (
                  <li key={a.id}>
                    <AppointmentCard appointment={a} showDate />
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
