"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarPlus, LogOut, Search, UserRound } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { ConsultationList } from "@/components/portal/consultation-list";
import { UpcomingConsultation } from "@/components/portal/upcoming-consultation";
import { useAppointments } from "@/components/providers/appointments-provider";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function PatientPortalPage() {
  const router = useRouter();
  const { ready, patientAppointments } = useAppointments();
  const { session, logout } = useAuth();

  const firstName = (session?.name ?? "there").split(" ")[0];

  if (!ready) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-[200px] rounded-xl" />
        <Skeleton className="h-[300px] rounded-xl" />
      </div>
    );
  }

  const mine = patientAppointments();
  const upcoming = mine
    .filter((a) => a.status === "scheduled" || a.status === "waiting" || a.status === "in-progress")
    .sort((a, b) => +new Date(a.dateISO) - +new Date(b.dateISO));
  const next = upcoming[0];
  const completed = mine
    .filter((a) => a.status === "completed")
    .sort((a, b) => +new Date(b.dateISO) - +new Date(a.dateISO));

  const handleSignOut = () => {
    logout();
    router.replace("/login");
  };

  return (
    <div className="space-y-6 lg:space-y-8">
      <PageHeader
        eyebrow="Patient portal"
        title={`Welcome back, ${firstName}`}
        description="Join your upcoming consultation and revisit summaries from past visits."
        actions={
          <Button asChild>
            <Link href="/doctors">
              <Search />
              Book a consultation
            </Link>
          </Button>
        }
      />

      {next ? (
        <UpcomingConsultation appointment={next} />
      ) : (
        <Card className="flex flex-col items-center justify-center gap-3 p-10 text-center">
          <CalendarPlus className="size-8 text-muted-foreground" />
          <div>
            <p className="text-base font-semibold">No upcoming consultation</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Book an online consultation with a trusted doctor.
            </p>
          </div>
          <Button asChild>
            <Link href="/doctors">
              <Search />
              Find a doctor
            </Link>
          </Button>
        </Card>
      )}

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ConsultationList
            appointments={completed}
            title="Previous consultations"
            description="View the summary and transcript from each of your past visits."
          />
        </div>

        <Card className="h-fit p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            Your profile
          </p>
          <div className="mt-4 flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-full bg-primary-subtle text-sm font-semibold text-primary">
              {session?.initials ?? <UserRound className="size-5" />}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{session?.name ?? "Patient"}</p>
              <p className="truncate text-xs text-muted-foreground">{session?.email}</p>
            </div>
          </div>
          <Button variant="outline" className="mt-5 w-full" onClick={handleSignOut}>
            <LogOut />
            Sign out
          </Button>
        </Card>
      </section>
    </div>
  );
}
