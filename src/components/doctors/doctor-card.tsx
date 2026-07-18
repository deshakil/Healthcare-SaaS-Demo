import Link from "next/link";
import { CalendarCheck, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { DoctorSummary } from "@/lib/doctors";
import { cn } from "@/lib/utils";

export function DoctorCard({ doctor }: { doctor: DoctorSummary }) {
  return (
    <Card interactive className="flex h-full flex-col p-5">
      <div className="flex items-start gap-4">
        <span
          className="flex size-14 shrink-0 items-center justify-center rounded-2xl text-lg font-semibold text-white shadow-soft"
          style={{ backgroundColor: doctor.avatarColor }}
          aria-hidden
        >
          {doctor.initials}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Link
              href={`/doctors/${doctor.id}`}
              className="truncate text-base font-semibold tracking-[-0.01em] hover:text-primary"
            >
              {doctor.fullName}
            </Link>
          </div>
          <p className="truncate text-sm text-primary">{doctor.specialty}</p>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Star className="size-3.5 fill-amber-400 text-amber-400" />
              {doctor.rating.toFixed(1)}
              <span className="text-muted-foreground/70">({doctor.reviewCount})</span>
            </span>
            <span>{doctor.yearsExperience} yrs exp.</span>
          </div>
        </div>
      </div>

      <p className="mt-4 line-clamp-2 flex-1 text-sm leading-relaxed text-muted-foreground">
        {doctor.focus}
      </p>

      <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-4">
        <div>
          <p className="text-xs text-muted-foreground">Consultation fee</p>
          <p className="text-sm font-semibold tabular-nums">${doctor.fee}</p>
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
            doctor.availableToday
              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
              : "bg-muted text-muted-foreground",
          )}
        >
          <CalendarCheck className="size-3.5" />
          {doctor.availableToday ? "Available today" : "Next available soon"}
        </span>
      </div>

      <div className="mt-4 flex gap-2">
        <Button variant="outline" className="flex-1" asChild>
          <Link href={`/doctors/${doctor.id}`}>View profile</Link>
        </Button>
        <Button className="flex-1" asChild>
          <Link href={`/doctors/${doctor.id}/book`}>Book</Link>
        </Button>
      </div>
    </Card>
  );
}
