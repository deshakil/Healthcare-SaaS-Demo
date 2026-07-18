import {
  CalendarClock,
  ClipboardList,
  Clock,
  MessageSquareText,
  Sparkles,
  Stethoscope,
  Users,
  Video,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import type { ConsultationView } from "@/lib/consultation-content";
import { cn } from "@/lib/utils";

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

const sentimentTone: Record<string, StatusTone> = {
  positive: "success",
  neutral: "neutral",
  concerned: "warning",
  urgent: "critical",
};

const roleStyles: Record<string, { dot: string; bubble: string }> = {
  doctor: { dot: "bg-primary", bubble: "bg-primary-subtle/60 border-primary/15" },
  patient: { dot: "bg-sky-500", bubble: "bg-muted/70 border-border/70" },
  nurse: { dot: "bg-violet-500", bubble: "bg-violet-50/60 border-violet-500/15 dark:bg-violet-500/5" },
  system: { dot: "bg-slate-400", bubble: "bg-muted/50 border-border/70" },
};

export function ClinicalSummary({ data }: { data: ConsultationView }) {
  return (
    <div className="space-y-6">
      {/* Hero */}
      <Card data-tour="summary" className="overflow-hidden">
        <div className="relative bg-gradient-to-br from-primary/12 via-primary/5 to-transparent p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-sky-500/15 text-lg font-semibold text-sky-600 ring-2 ring-sky-500/20 dark:text-sky-400">
                {data.patientInitials}
              </span>
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-subtle px-2.5 py-0.5 text-xs font-semibold text-primary">
                  <Sparkles className="size-3.5" />
                  AI Consultation Summary
                </span>
                <h1 className="mt-2 text-xl font-semibold tracking-[-0.01em]">{data.patientName}</h1>
                <p className="text-sm text-muted-foreground">{data.reason}</p>
              </div>
            </div>
            <div className="rounded-xl border border-border/70 bg-card/70 p-3 text-sm backdrop-blur-sm">
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Confidence</span>
                <span className="font-semibold text-primary">
                  {Math.round(data.summary.confidence * 100)}%
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-32 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${Math.round(data.summary.confidence * 100)}%` }}
                />
              </div>
              <p className="mt-2 text-[0.6875rem] text-muted-foreground">{data.summary.model}</p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Stethoscope className="size-3.5" />
              {data.doctorName} · {data.specialty}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarClock className="size-3.5" />
              {fmtDate(data.dateISO)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" />
              {data.durationMinutes} min
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Video className="size-3.5" />
              Online video consultation
            </span>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main */}
        <div className="space-y-6 lg:col-span-2">
          <Card className="border-primary/15 bg-primary-subtle/30">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                <Sparkles className="size-4" />
                Summary
              </div>
              <p className="mt-2.5 text-[0.95rem] leading-relaxed">{data.summary.overview}</p>
              {data.summary.keyPoints.length > 0 && (
                <ul className="mt-4 space-y-2">
                  {data.summary.keyPoints.map((point, i) => (
                    <li key={i} className="flex gap-2.5 text-sm">
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          {(data.summary.assessment || data.summary.plan) && (
            <div className="grid gap-4 sm:grid-cols-2">
              {data.summary.assessment && (
                <Card className="p-5">
                  <h3 className="text-sm font-semibold">Assessment</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {data.summary.assessment}
                  </p>
                </Card>
              )}
              {data.summary.plan && (
                <Card className="p-5">
                  <h3 className="text-sm font-semibold">Plan</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {data.summary.plan}
                  </p>
                </Card>
              )}
            </div>
          )}
        </div>

        {/* Aside */}
        <div className="space-y-6">
          <Card className="p-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <ClipboardList className="size-4 text-muted-foreground" />
              At a glance
            </h3>
            <dl className="mt-3 space-y-3 text-sm">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Reason for visit
                </dt>
                <dd className="mt-0.5 font-medium">{data.reason}</dd>
              </div>
              <div className="flex items-center justify-between border-t border-border/60 pt-3">
                <dt className="text-muted-foreground">Tone</dt>
                <dd>
                  <StatusBadge tone={sentimentTone[data.summary.sentiment] ?? "neutral"} dot={false} className="capitalize">
                    {data.summary.sentiment}
                  </StatusBadge>
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Duration</dt>
                <dd className="font-medium tabular-nums">{data.durationMinutes} min</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <MessageSquareText className="size-3.5" />
                  Words transcribed
                </dt>
                <dd className="font-medium tabular-nums">{data.wordCount.toLocaleString()}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <Users className="size-3.5" />
                  Speakers
                </dt>
                <dd className="font-medium tabular-nums">{data.speakerCount}</dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>

      {/* Full transcript */}
      <Card id="transcript" className="scroll-mt-24 overflow-hidden">
        <div className="flex items-center gap-2 border-b border-border/70 px-5 py-4">
          <MessageSquareText className="size-4 text-primary" />
          <h3 className="text-sm font-semibold">Full transcript</h3>
          <span className="ml-auto text-xs text-muted-foreground">
            {data.transcript.length} exchanges
          </span>
        </div>
        <ol className="space-y-4 p-5">
          {data.transcript.map((turn, i) => {
            const style = roleStyles[turn.role] ?? roleStyles.system;
            return (
              <li key={i} className="flex flex-col gap-1">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                  <span className={cn("size-1.5 rounded-full", style.dot)} />
                  {turn.speaker}
                  <span className="font-mono font-normal text-muted-foreground/70">· {turn.t}</span>
                </span>
                <p className={cn("rounded-xl border px-3.5 py-2.5 text-sm leading-relaxed", style.bubble)}>
                  {turn.text}
                </p>
              </li>
            );
          })}
        </ol>
      </Card>

      <p className="text-center text-xs text-muted-foreground">
        This summary and transcript were generated by simulated AI for demonstration purposes only.
      </p>
    </div>
  );
}
