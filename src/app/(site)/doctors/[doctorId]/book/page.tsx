"use client";

import * as React from "react";
import Link from "next/link";
import { notFound, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Loader2,
  Mail,
  Phone,
  Stethoscope,
  User,
} from "lucide-react";

import { useAppointments } from "@/components/providers/appointments-provider";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { generateSlots, getDoctor } from "@/lib/doctors";
import { cn } from "@/lib/utils";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface DayOption {
  key: string;
  label: string;
  weekday: string;
  dayNum: number;
  month: string;
}

function buildDays(): DayOption[] {
  const out: DayOption[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    out.push({
      key: d.toISOString().slice(0, 10),
      label: i === 0 ? "Today" : i === 1 ? "Tomorrow" : d.toLocaleDateString("en-US", { weekday: "long" }),
      weekday: d.toLocaleDateString("en-US", { weekday: "short" }),
      dayNum: d.getDate(),
      month: d.toLocaleDateString("en-US", { month: "short" }),
    });
  }
  return out;
}

const STEPS = ["Choose a time", "Your details", "Confirm"];

export default function BookAppointmentPage({
  params,
}: {
  params: Promise<{ doctorId: string }>;
}) {
  const { doctorId } = React.use(params);
  const doctor = getDoctor(doctorId);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { book } = useAppointments();
  const { session } = useAuth();

  const days = React.useMemo(buildDays, []);
  const [step, setStep] = React.useState(0);
  const [dateKey, setDateKey] = React.useState(days[0].key);
  const [time, setTime] = React.useState<string | null>(searchParams.get("time"));
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [reason, setReason] = React.useState("");
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [submitting, setSubmitting] = React.useState(false);

  // Prefill details for a signed-in patient.
  React.useEffect(() => {
    if (session?.role === "patient") {
      setName((n) => n || session.name);
      setEmail((e) => e || session.email);
    }
  }, [session]);

  if (!doctor) notFound();

  const slots = React.useMemo(
    () => generateSlots(doctor.id, dateKey),
    [doctor.id, dateKey],
  );
  const selectedDay = days.find((d) => d.key === dateKey) ?? days[0];
  const timeLabel = slots.find((s) => s.time === time)?.label ?? time;

  const validateDetails = () => {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = "Please enter your name.";
    if (!email.trim()) next.email = "Please enter your email.";
    else if (!EMAIL_RE.test(email.trim())) next.email = "Enter a valid email address.";
    if (!phone.trim()) next.phone = "Please enter your phone number.";
    if (!reason.trim()) next.reason = "Let the doctor know the reason for your visit.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const goNext = () => {
    if (step === 0) {
      if (!time) {
        setErrors({ time: "Please select a time slot." });
        return;
      }
      setErrors({});
      setStep(1);
    } else if (step === 1) {
      if (validateDetails()) setStep(2);
    }
  };

  const confirm = () => {
    if (!time) return;
    setSubmitting(true);
    const dateISO = new Date(`${dateKey}T${time}:00`).toISOString();
    const appt = book({
      doctorId: doctor.id,
      patientName: name.trim(),
      patientEmail: email.trim(),
      patientPhone: phone.trim(),
      reason: reason.trim(),
      dateISO,
      time,
    });
    // Brief delay for a realistic confirmation feel.
    setTimeout(() => router.push(`/appointment/${appt.id}`), 500);
  };

  return (
    <div className="mx-auto w-full max-w-[70rem] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <Button variant="ghost" size="sm" asChild className="mb-6 text-muted-foreground">
        <Link href={`/doctors/${doctor.id}`}>
          <ArrowLeft />
          Back to profile
        </Link>
      </Button>

      {/* Step indicator */}
      <div className="mb-8 flex items-center gap-2">
        {STEPS.map((label, i) => (
          <React.Fragment key={label}>
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "flex size-7 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                  i < step
                    ? "bg-primary text-primary-foreground"
                    : i === step
                      ? "bg-primary text-primary-foreground ring-4 ring-primary/15"
                      : "bg-muted text-muted-foreground",
                )}
              >
                {i < step ? <Check className="size-3.5" /> : i + 1}
              </span>
              <span
                className={cn(
                  "hidden text-sm font-medium sm:inline",
                  i <= step ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && <div className="h-px flex-1 bg-border" />}
          </React.Fragment>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        {/* Step content */}
        <Card data-tour="slot-picker" className="p-6">
          {step === 0 && (
            <div>
              <h2 className="text-lg font-semibold">Choose a date & time</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Select an available slot for your online consultation.
              </p>

              <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
                {days.map((d) => (
                  <button
                    key={d.key}
                    onClick={() => {
                      setDateKey(d.key);
                      setTime(null);
                    }}
                    className={cn(
                      "flex min-w-[4.5rem] shrink-0 flex-col items-center rounded-xl border px-3 py-2.5 transition-colors",
                      dateKey === d.key
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card hover:bg-accent",
                    )}
                  >
                    <span className="text-[0.6875rem] font-medium uppercase opacity-80">
                      {d.weekday}
                    </span>
                    <span className="text-lg font-semibold tabular-nums leading-tight">
                      {d.dayNum}
                    </span>
                    <span className="text-[0.6875rem] opacity-80">{d.month}</span>
                  </button>
                ))}
              </div>

              <p className="mt-6 text-sm font-medium">{selectedDay.label}</p>
              <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-4">
                {slots.map((s) => (
                  <button
                    key={s.time}
                    disabled={!s.available}
                    onClick={() => setTime(s.time)}
                    className={cn(
                      "rounded-lg border px-2 py-2 text-sm font-medium transition-colors",
                      !s.available && "cursor-not-allowed border-dashed border-border/60 text-muted-foreground/40",
                      s.available && time === s.time && "border-primary bg-primary text-primary-foreground",
                      s.available && time !== s.time && "border-border bg-card hover:bg-accent",
                    )}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              {errors.time && <p className="mt-3 text-sm text-destructive">{errors.time}</p>}
            </div>
          )}

          {step === 1 && (
            <div>
              <h2 className="text-lg font-semibold">Your details</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                We&apos;ll use these to confirm your appointment.
              </p>

              <div className="mt-5 space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="name">Full name</Label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input id="name" className="pl-9" value={name} placeholder="Jane Doe"
                      onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name} />
                  </div>
                  {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="email">Email</Label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                      <Input id="email" type="email" className="pl-9" value={email} placeholder="you@example.com"
                        onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} />
                    </div>
                    {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="phone">Phone number</Label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                      <Input id="phone" className="pl-9" value={phone} placeholder="(555) 123-4567"
                        onChange={(e) => setPhone(e.target.value)} aria-invalid={!!errors.phone} />
                    </div>
                    {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="reason">Reason for consultation</Label>
                  <textarea
                    id="reason"
                    rows={3}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Briefly describe what you'd like to discuss…"
                    aria-invalid={!!errors.reason}
                    className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm shadow-xs transition-colors placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/12 aria-[invalid=true]:border-destructive"
                  />
                  {errors.reason && <p className="text-xs text-destructive">{errors.reason}</p>}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="text-lg font-semibold">Review & confirm</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Please confirm the details of your online consultation.
              </p>

              <dl className="mt-5 divide-y divide-border/70 rounded-xl border border-border/70">
                {[
                  ["Doctor", `${doctor.fullName} · ${doctor.specialty}`],
                  ["Date", selectedDay.label],
                  ["Time", timeLabel ?? "—"],
                  ["Patient", name],
                  ["Email", email],
                  ["Phone", phone],
                  ["Reason", reason],
                  ["Fee", `$${doctor.fee}`],
                ].map(([k, v]) => (
                  <div key={k} className="flex gap-4 px-4 py-2.5 text-sm">
                    <dt className="w-24 shrink-0 text-muted-foreground">{k}</dt>
                    <dd className="min-w-0 flex-1 font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* Navigation */}
          <div className="mt-6 flex items-center justify-between gap-3 border-t border-border/70 pt-5">
            {step > 0 ? (
              <Button variant="ghost" onClick={() => setStep((s) => s - 1)} disabled={submitting}>
                <ArrowLeft />
                Back
              </Button>
            ) : (
              <span />
            )}
            {step < 2 ? (
              <Button onClick={goNext}>
                Continue
                <ArrowRight />
              </Button>
            ) : (
              <Button onClick={confirm} disabled={submitting}>
                {submitting ? <Loader2 className="animate-spin" /> : <Check />}
                {submitting ? "Confirming…" : "Confirm booking"}
              </Button>
            )}
          </div>
        </Card>

        {/* Doctor summary aside */}
        <div>
          <Card className="sticky top-24 p-6">
            <div className="flex items-center gap-3">
              <span
                className="flex size-12 shrink-0 items-center justify-center rounded-2xl text-base font-semibold text-white"
                style={{ backgroundColor: doctor.avatarColor }}
                aria-hidden
              >
                {doctor.initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{doctor.fullName}</p>
                <p className="truncate text-xs text-primary">{doctor.specialty}</p>
              </div>
            </div>

            <dl className="mt-5 space-y-3 border-t border-border/70 pt-5 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="size-4" />
                <span className="text-foreground">{selectedDay.label}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="size-4" />
                <span className="text-foreground">{timeLabel ?? "Select a time"}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Stethoscope className="size-4" />
                <span className="text-foreground">Online video consultation</span>
              </div>
            </dl>

            <div className="mt-5 flex items-center justify-between border-t border-border/70 pt-4">
              <span className="text-sm text-muted-foreground">Consultation fee</span>
              <span className="text-lg font-semibold tabular-nums">${doctor.fee}</span>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
