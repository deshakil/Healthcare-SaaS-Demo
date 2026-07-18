"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  AudioLines,
  CalendarCheck,
  FileText,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  Video,
} from "lucide-react";

import { DoctorCard } from "@/components/doctors/doctor-card";
import { AppPreview } from "@/components/marketing/app-preview";
import { MarketingFooter } from "@/components/marketing/marketing-footer";
import { SiteHeader } from "@/components/marketing/site-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { doctors } from "@/lib/doctors";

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
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const benefits = [
  {
    icon: Search,
    title: "Find the right doctor",
    description:
      "Browse trusted, verified doctors by specialty, experience, and rating — and see who's available today.",
  },
  {
    icon: CalendarCheck,
    title: "Book in minutes",
    description:
      "Pick a time that works for you and confirm your online consultation instantly. No phone calls.",
  },
  {
    icon: Video,
    title: "Secure video consultations",
    description:
      "Meet your doctor face to face in a private, encrypted one-to-one video room from anywhere.",
  },
  {
    icon: AudioLines,
    title: "AI live transcription",
    description:
      "Every consultation is transcribed as you talk and turned into a clear summary you can keep.",
  },
];

const steps = [
  { icon: Search, title: "Find a doctor", description: "Browse specialists and read verified reviews." },
  { icon: CalendarCheck, title: "Pick a time & book", description: "Choose an available slot and confirm in seconds." },
  { icon: Video, title: "Join the consultation", description: "Meet in a secure video room at your scheduled time." },
  { icon: Sparkles, title: "Get your AI summary", description: "Receive a transcript and summary right after." },
];

export default function LandingPage() {
  const featured = doctors.filter((d) => d.availableToday).slice(0, 3);

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden bg-app-radial">
          <div className="mx-auto grid w-full max-w-[80rem] items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-8 lg:px-8 lg:py-24">
            <div>
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-xs"
              >
                <span className="flex size-1.5 rounded-full bg-emerald-500" />
                HIPAA compliant · Powered by AI transcription
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="mt-5 text-balance text-4xl font-semibold tracking-[-0.03em] text-foreground sm:text-5xl lg:text-[3.3rem] lg:leading-[1.06]"
              >
                Book online consultations with trusted doctors
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground"
              >
                Secure one-to-one video consultations powered by AI transcription.
                See a doctor from the comfort of home and get a clear summary of
                every visit.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.19, ease: [0.16, 1, 0.3, 1] }}
                className="mt-8 flex flex-col gap-3 sm:flex-row"
              >
                <Button size="lg" asChild>
                  <Link href="/doctors">
                    <Search />
                    Find a doctor
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/login?role=doctor">
                    <Stethoscope />
                    I&apos;m a doctor
                  </Link>
                </Button>
                <Button size="lg" variant="ghost" asChild>
                  <Link href="/demo">
                    See how it works
                    <ArrowRight />
                  </Link>
                </Button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="mt-8 flex items-center gap-3 text-sm text-muted-foreground"
              >
                <div className="flex text-amber-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="size-4 fill-current" />
                  ))}
                </div>
                <span>Rated 4.8/5 across thousands of online consultations</span>
              </motion.div>
            </div>

            <AppPreview />
          </div>
        </section>

        {/* Benefits */}
        <section className="border-y border-border/60 bg-muted/20">
          <div className="mx-auto w-full max-w-[80rem] px-4 py-16 sm:px-6 lg:px-8">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {benefits.map((b, i) => (
                <Reveal key={b.title} delay={i * 0.06}>
                  <Card className="h-full p-6">
                    <div className="flex size-11 items-center justify-center rounded-xl bg-primary-subtle text-primary">
                      <b.icon className="size-5" strokeWidth={2} />
                    </div>
                    <h3 className="mt-4 text-base font-semibold">{b.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {b.description}
                    </p>
                  </Card>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-20">
          <div className="mx-auto w-full max-w-[80rem] px-4 py-20 sm:px-6 lg:px-8">
            <Reveal className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                How it works
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
                See a doctor in four simple steps
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                From finding the right doctor to receiving your summary — all online.
              </p>
            </Reveal>

            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((s, i) => (
                <Reveal key={s.title} delay={i * 0.07}>
                  <Card className="h-full p-6">
                    <div className="flex items-center gap-3">
                      <span className="flex size-11 items-center justify-center rounded-xl bg-primary-subtle text-primary">
                        <s.icon className="size-5" strokeWidth={2} />
                      </span>
                      <span className="text-sm font-semibold tabular-nums text-muted-foreground">
                        Step {i + 1}
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-semibold">{s.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {s.description}
                    </p>
                  </Card>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Featured doctors */}
        <section className="bg-muted/20">
          <div className="mx-auto w-full max-w-[80rem] px-4 py-20 sm:px-6 lg:px-8">
            <Reveal className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-xl">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                  Featured doctors
                </p>
                <h2 className="mt-3 text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
                  Trusted specialists, available today
                </h2>
              </div>
              <Button variant="outline" asChild>
                <Link href="/doctors">
                  View all doctors
                  <ArrowRight />
                </Link>
              </Button>
            </Reveal>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((d, i) => (
                <Reveal key={d.id} delay={i * 0.06}>
                  <DoctorCard doctor={d} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Trust / security strip */}
        <section className="scroll-mt-20">
          <div className="mx-auto grid w-full max-w-[80rem] gap-6 px-4 py-16 sm:px-6 sm:grid-cols-3 lg:px-8">
            {[
              [ShieldCheck, "Private & secure", "Encrypted one-to-one video. Your consultation stays between you and your doctor."],
              [AudioLines, "Never miss a detail", "AI transcribes the conversation live so nothing important is forgotten."],
              [FileText, "A summary you keep", "Every consultation is saved with a transcript and summary you can revisit anytime."],
            ].map(([Icon, title, desc]) => {
              const LucideIcon = Icon as typeof ShieldCheck;
              return (
                <Reveal key={title as string}>
                  <div className="flex gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-subtle text-primary">
                      <LucideIcon className="size-5" />
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold">{title as string}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {desc as string}
                      </p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* CTA */}
        <section className="px-4 pb-20 sm:px-6 lg:px-8">
          <Reveal className="mx-auto w-full max-w-[80rem]">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-primary/80 px-6 py-16 text-center shadow-elevated sm:px-12">
              <div
                aria-hidden
                className="absolute inset-0 opacity-20 [background:radial-gradient(40rem_40rem_at_20%_-20%,white,transparent)]"
              />
              <div className="relative">
                <h2 className="text-balance text-3xl font-semibold tracking-[-0.02em] text-primary-foreground sm:text-4xl">
                  Ready to see a doctor?
                </h2>
                <p className="mx-auto mt-4 max-w-xl text-primary-foreground/85">
                  Book a secure online consultation today and get an AI-powered
                  summary of your visit.
                </p>
                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <Button size="lg" variant="secondary" asChild>
                    <Link href="/doctors">
                      <Search />
                      Find a doctor
                    </Link>
                  </Button>
                  <Button
                    size="lg"
                    asChild
                    className="bg-primary-foreground/10 text-primary-foreground ring-1 ring-inset ring-primary-foreground/30 hover:bg-primary-foreground/20"
                  >
                    <Link href="/login?role=patient">
                      Patient sign in
                      <ArrowRight />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
