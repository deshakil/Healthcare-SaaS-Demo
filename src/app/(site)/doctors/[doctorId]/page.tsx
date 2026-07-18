import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarCheck,
  Check,
  Clock,
  GraduationCap,
  Languages,
  Star,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { generateSlots, getDoctor, getReviews } from "@/lib/doctors";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ doctorId: string }>;
}): Promise<Metadata> {
  const { doctorId } = await params;
  const doctor = getDoctor(doctorId);
  return { title: doctor ? `${doctor.fullName} · ${doctor.specialty}` : "Doctor" };
}

export default async function DoctorProfilePage({
  params,
}: {
  params: Promise<{ doctorId: string }>;
}) {
  const { doctorId } = await params;
  const doctor = getDoctor(doctorId);
  if (!doctor) notFound();

  const reviews = getReviews(doctor.id);
  const todayKey = new Date().toISOString().slice(0, 10);
  const slots = generateSlots(doctor.id, todayKey).filter((s) => s.available).slice(0, 6);

  return (
    <div className="mx-auto w-full max-w-[80rem] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <Button variant="ghost" size="sm" asChild className="mb-6 text-muted-foreground">
        <Link href="/doctors">
          <ArrowLeft />
          All doctors
        </Link>
      </Button>

      <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        {/* Main column */}
        <div className="space-y-8">
          {/* Identity */}
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <span
              className="flex size-20 shrink-0 items-center justify-center rounded-3xl text-2xl font-semibold text-white shadow-soft"
              style={{ backgroundColor: doctor.avatarColor }}
              aria-hidden
            >
              {doctor.initials}
            </span>
            <div>
              <h1 className="text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
                {doctor.fullName}
              </h1>
              <p className="mt-1 text-primary">
                {doctor.specialty} · {doctor.credentials}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Star className="size-4 fill-amber-400 text-amber-400" />
                  <span className="font-medium text-foreground">{doctor.rating.toFixed(1)}</span>
                  ({doctor.reviewCount} reviews)
                </span>
                <span>{doctor.yearsExperience} years experience</span>
              </div>
            </div>
          </div>

          {/* About */}
          <Card className="p-6">
            <h2 className="text-base font-semibold">About</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{doctor.bio}</p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Focus areas: {doctor.focus}.
            </p>
            <div className="mt-5 grid gap-4 border-t border-border/70 pt-5 sm:grid-cols-3">
              <div className="flex items-start gap-2.5">
                <GraduationCap className="mt-0.5 size-4 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Education</p>
                  <p className="text-sm font-medium">{doctor.education}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Languages className="mt-0.5 size-4 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Languages</p>
                  <p className="text-sm font-medium">{doctor.languages.join(", ")}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 size-4 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Experience</p>
                  <p className="text-sm font-medium">{doctor.yearsExperience} years</p>
                </div>
              </div>
            </div>
          </Card>

          {/* Reviews */}
          <div>
            <h2 className="text-base font-semibold">Patient reviews</h2>
            <div className="mt-4 space-y-3">
              {reviews.map((r) => (
                <Card key={r.id} className="p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="flex size-9 items-center justify-center rounded-full bg-primary-subtle text-xs font-semibold text-primary">
                        {r.initials}
                      </span>
                      <div>
                        <p className="text-sm font-medium">{r.author}</p>
                        <p className="text-xs text-muted-foreground">{r.when}</p>
                      </div>
                    </div>
                    <div className="flex text-amber-500">
                      {Array.from({ length: r.rating }).map((_, i) => (
                        <Star key={i} className="size-3.5 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{r.text}</p>
                </Card>
              ))}
            </div>
          </div>
        </div>

        {/* Booking aside */}
        <div>
          <Card data-tour="booking-card" className="sticky top-24 p-6">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Consultation fee</p>
                <p className="text-2xl font-semibold tabular-nums">${doctor.fee}</p>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                  doctor.availableToday
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                <CalendarCheck className="size-3.5" />
                {doctor.availableToday ? "Available today" : "Book ahead"}
              </span>
            </div>

            <div className="mt-5">
              <p className="text-sm font-medium">Available today</p>
              {slots.length > 0 ? (
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {slots.map((s) => (
                    <Button key={s.time} variant="outline" size="sm" asChild>
                      <Link href={`/doctors/${doctor.id}/book?time=${s.time}`}>
                        {s.label}
                      </Link>
                    </Button>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">
                  No open slots today — pick another date when booking.
                </p>
              )}
            </div>

            <Button size="lg" className="mt-6 w-full" asChild>
              <Link href={`/doctors/${doctor.id}/book`}>Book appointment</Link>
            </Button>

            <ul className="mt-5 space-y-2 border-t border-border/70 pt-5">
              {[
                "Secure one-to-one video consultation",
                "Live AI transcription of your visit",
                "Written summary you can keep",
              ].map((p) => (
                <li key={p} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                  {p}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
