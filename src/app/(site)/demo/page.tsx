"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  ArrowRight,
  AudioLines,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  FileText,
  LayoutDashboard,
  LogIn,
  PlayCircle,
  Search,
  Sparkles,
  Stethoscope,
  UserRound,
  Video,
  type LucideIcon,
} from "lucide-react";

import { useWalkthrough } from "@/components/providers/walkthrough-provider";
import { AppPreview } from "@/components/marketing/app-preview";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface Step {
  icon: LucideIcon;
  title: string;
  text: string;
  href?: string;
  hrefLabel?: string;
}

const patientSteps: Step[] = [
  {
    icon: Search,
    title: "Browse doctors",
    text: "Patients search verified doctors by specialty, rating, experience, and who's available today.",
    href: "/doctors",
    hrefLabel: "Open doctor directory",
  },
  {
    icon: UserRound,
    title: "View a doctor's profile",
    text: "See the doctor's bio, experience, languages, consultation fee, patient reviews, and open time slots.",
    href: "/doctors/doc_001",
    hrefLabel: "View a sample profile",
  },
  {
    icon: CalendarCheck,
    title: "Book an appointment",
    text: "A simple three-step flow — pick a date & time, add a few details, and confirm. No phone calls.",
    href: "/doctors/doc_001/book",
    hrefLabel: "Try the booking flow",
  },
  {
    icon: Video,
    title: "Join the waiting room",
    text: "At the scheduled time, the patient joins a Zoom-style waiting room with camera & mic preview until the doctor arrives.",
    href: "/portal",
    hrefLabel: "Sign in, then Join",
  },
  {
    icon: AudioLines,
    title: "Have the consultation",
    text: "A secure one-to-one video consultation — the AI transcribes the conversation live, word by word.",
  },
  {
    icon: Sparkles,
    title: "Get the AI summary",
    text: "When the visit ends, an AI summary and the full transcript are generated automatically. Copy or download anytime.",
  },
  {
    icon: FileText,
    title: "Revisit anytime",
    text: "Every consultation is saved to the patient's history with its transcript and summary.",
    href: "/portal/history",
    hrefLabel: "See patient history",
  },
];

const doctorSteps: Step[] = [
  {
    icon: LogIn,
    title: "Sign in",
    text: "Doctors sign in to a focused, distraction-free dashboard built around consultations.",
    href: "/login?role=doctor",
    hrefLabel: "Go to doctor sign in",
  },
  {
    icon: LayoutDashboard,
    title: "See who's waiting",
    text: "The dashboard surfaces today's appointments, patients currently waiting, upcoming visits, and completed consultations.",
    href: "/dashboard",
    hrefLabel: "Open doctor dashboard",
  },
  {
    icon: Video,
    title: "Join the consultation",
    text: "One click joins a waiting patient in the secure video room — no setup, no downloads.",
  },
  {
    icon: AudioLines,
    title: "Live AI transcription",
    text: "The conversation is transcribed in real time, so the doctor can focus on the patient instead of note-taking.",
  },
  {
    icon: ClipboardCheck,
    title: "End & review",
    text: "Ending the consultation instantly produces an AI summary, saved to the consultation history.",
    href: "/dashboard/history",
    hrefLabel: "See consultation history",
  },
];

const features: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: CalendarCheck, title: "Online booking", text: "Self-service scheduling with real-time availability." },
  { icon: Video, title: "Secure video", text: "Private, encrypted one-to-one consultations." },
  { icon: AudioLines, title: "Live AI transcription", text: "The conversation transcribed as it happens." },
  { icon: Sparkles, title: "Instant AI summary", text: "A clear summary generated the moment a visit ends." },
  { icon: FileText, title: "Consultation history", text: "Every transcript and summary, saved and searchable." },
];

const credentials = [
  { role: "Doctor", email: "a.moreau@meridian.health", href: "/login?role=doctor" },
  { role: "Patient", email: "priya.nair@example.com", href: "/login?role=patient" },
];

function StepList({ steps, accent }: { steps: Step[]; accent: string }) {
  return (
    <ol className="relative space-y-6">
      <span aria-hidden className="absolute bottom-3 left-[18px] top-3 w-px bg-border" />
      {steps.map((s, i) => (
        <Reveal key={s.title} delay={i * 0.04}>
          <li className="relative flex gap-4">
            <span
              className={cn(
                "relative z-10 flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold ring-4 ring-background",
                accent,
              )}
            >
              {i + 1}
            </span>
            <div className="min-w-0 flex-1 pt-1">
              <div className="flex items-center gap-2">
                <s.icon className="size-4 text-muted-foreground" />
                <h3 className="text-sm font-semibold">{s.title}</h3>
              </div>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
              {s.href && (
                <Link
                  href={s.href}
                  className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-primary transition-opacity hover:opacity-80"
                >
                  {s.hrefLabel}
                  <ArrowRight className="size-3.5" />
                </Link>
              )}
            </div>
          </li>
        </Reveal>
      ))}
    </ol>
  );
}

export default function DemoPage() {
  const { start } = useWalkthrough();

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Copied to clipboard");
    } catch {
      toast.error("Couldn't copy");
    }
  };

  return (
    <div className="mx-auto w-full max-w-[80rem] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      {/* Hero */}
      <section className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-xs"
          >
            <PlayCircle className="size-3.5 text-primary" />
            Guided product tour
          </motion.div>
          <h1 className="mt-5 text-balance text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
            How Meridian works
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Meridian is an online consultation platform: patients book a doctor,
            both meet in a secure video room, and an AI transcribes the visit and
            writes the summary. Follow the two paths below — or jump straight in.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Button size="lg" onClick={start}>
              <PlayCircle />
              Start the guided walkthrough
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/doctors">
                <Search />
                Explore on my own
              </Link>
            </Button>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            A 2-minute guided tour that walks through the real product, screen by
            screen — no sign-in required.
          </p>
        </div>
        <AppPreview />
      </section>

      {/* Demo credentials */}
      <section className="mt-14">
        <Card className="overflow-hidden">
          <div className="flex flex-col gap-4 border-b border-border/70 bg-muted/30 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold">Demo sign-in details</h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Use these on the sign-in screen. The same password works for both.
              </p>
            </div>
            <button
              onClick={() => copy("meridian")}
              className="inline-flex items-center gap-2 self-start rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium shadow-xs transition-colors hover:bg-accent"
            >
              Password: <span className="font-mono">meridian</span>
              <Copy className="size-3.5 text-muted-foreground" />
            </button>
          </div>
          <div className="grid divide-y divide-border/70 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
            {credentials.map((c) => (
              <div key={c.role} className="flex items-center justify-between gap-3 p-5">
                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {c.role}
                  </p>
                  <button
                    onClick={() => copy(c.email)}
                    className="mt-1 flex items-center gap-2 text-sm font-medium hover:text-primary"
                  >
                    <span className="truncate font-mono">{c.email}</span>
                    <Copy className="size-3.5 shrink-0 text-muted-foreground" />
                  </button>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href={c.href}>Sign in</Link>
                </Button>
              </div>
            ))}
          </div>
        </Card>
      </section>

      {/* Two journeys */}
      <section className="mt-16">
        <Reveal className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            The two journeys
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.02em]">
            One consultation, two perspectives
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
            The patient books and joins; the doctor sees them waiting and starts
            the visit. They meet in the same room.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <Card className="p-6">
            <div className="mb-6 flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400">
                <UserRound className="size-5" />
              </span>
              <div>
                <h3 className="text-lg font-semibold">Patient journey</h3>
                <p className="text-sm text-muted-foreground">From finding a doctor to their summary</p>
              </div>
            </div>
            <StepList steps={patientSteps} accent="bg-sky-500/15 text-sky-600 dark:text-sky-400" />
          </Card>

          <Card className="p-6">
            <div className="mb-6 flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary-subtle text-primary">
                <Stethoscope className="size-5" />
              </span>
              <div>
                <h3 className="text-lg font-semibold">Doctor journey</h3>
                <p className="text-sm text-muted-foreground">From dashboard to consultation history</p>
              </div>
            </div>
            <StepList steps={doctorSteps} accent="bg-primary-subtle text-primary" />
          </Card>
        </div>
      </section>

      {/* Essential features */}
      <section className="mt-16">
        <Reveal>
          <h2 className="text-2xl font-semibold tracking-[-0.02em]">Essential features</h2>
          <p className="mt-2 text-muted-foreground">Everything the product does, at a glance.</p>
        </Reveal>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {features.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.05}>
              <Card className="h-full p-5">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary-subtle text-primary">
                  <f.icon className="size-5" />
                </span>
                <h3 className="mt-3 text-sm font-semibold">{f.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{f.text}</p>
              </Card>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Suggested 2-minute flow */}
      <section className="mt-16">
        <Card className="overflow-hidden border-primary/15 bg-primary-subtle/20 p-6 sm:p-8">
          <div className="flex items-center gap-2 text-sm font-semibold text-primary">
            <PlayCircle className="size-4" />
            Prefer to click through yourself?
          </div>
          <ol className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            {[
              "Open the doctor directory and pick Dr. Moreau.",
              "Book an appointment — choose a slot, add details, confirm.",
              "Sign in as the patient and press “Join waiting room”.",
              "Wait a few seconds — the doctor joins and the call starts.",
              "Press “Start consultation” and watch the live transcription.",
              "End the consultation to see the AI summary and transcript.",
            ].map((t, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-[0.6875rem] font-semibold text-primary-foreground">
                  {i + 1}
                </span>
                <span>{t}</span>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button asChild>
              <Link href="/doctors/doc_001/book">
                <CalendarCheck />
                Book with Dr. Moreau
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/login?role=patient">
                Sign in as patient
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </Card>
      </section>

      {/* Prototype note */}
      <section className="mt-12">
        <div className="flex items-start gap-2.5 rounded-xl bg-muted/40 p-4 text-sm text-muted-foreground">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
          <p>
            This is a high-fidelity, front-end prototype. All doctors, appointments,
            and consultations are realistic mock data stored locally in your browser —
            there is no real video, speech recognition, or backend. Your booked
            appointments persist so you can walk the full flow end to end.
          </p>
        </div>
      </section>
    </div>
  );
}
