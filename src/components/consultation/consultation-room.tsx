"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Activity,
  ArrowLeft,
  ClipboardList,
  Loader2,
  Mail,
  Mic,
  MicOff,
  Pause,
  Phone,
  PhoneOff,
  Play,
  Sparkles,
  Square,
  Video,
  VideoOff,
  Wifi,
} from "lucide-react";

import { useAppointments } from "@/components/providers/appointments-provider";
import { useAuth } from "@/components/providers/auth-provider";
import { useWalkthrough } from "@/components/providers/walkthrough-provider";
import {
  LiveTranscript,
  type RecordingStatus,
  type RevealedTurn,
} from "@/components/consultation/live-transcript";
import { VideoTile } from "@/components/consultation/video-tile";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { getDoctor } from "@/lib/doctors";
import { getLiveScript } from "@/lib/consultation-scripts";
import { cn } from "@/lib/utils";

function formatElapsed(total: number) {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function RecordingIndicator({ status, elapsed }: { status: RecordingStatus; elapsed: number }) {
  const recording = status === "recording";
  const meta =
    status === "recording"
      ? { label: "REC", dot: "bg-rose-500", text: "text-rose-600 dark:text-rose-400" }
      : status === "paused"
        ? { label: "PAUSED", dot: "bg-amber-500", text: "text-amber-600 dark:text-amber-400" }
        : status === "stopped"
          ? { label: "ENDED", dot: "bg-slate-400", text: "text-muted-foreground" }
          : { label: "READY", dot: "bg-slate-400", text: "text-muted-foreground" };

  return (
    <div className="flex items-center gap-3 rounded-full border border-border/70 bg-card px-3 py-1.5 shadow-xs">
      <span className="flex items-center gap-1.5">
        <span className="relative flex size-2.5">
          {recording && (
            <span className={cn("absolute inline-flex size-full animate-ping rounded-full opacity-75", meta.dot)} />
          )}
          <span className={cn("relative inline-flex size-2.5 rounded-full", meta.dot)} />
        </span>
        <span className={cn("text-xs font-semibold tracking-wide", meta.text)}>{meta.label}</span>
      </span>
      <span className="font-mono text-sm font-semibold tabular-nums">{formatElapsed(elapsed)}</span>
      <span className="flex items-end gap-0.5">
        {[0, 1, 2, 3, 4].map((i) => (
          <motion.span
            key={i}
            className={cn("w-0.5 rounded-full", recording ? "bg-rose-500" : "bg-muted-foreground/40")}
            animate={recording ? { height: [4, 13, 7, 15, 5] } : { height: 5 }}
            transition={
              recording
                ? { duration: 0.9, repeat: Infinity, delay: i * 0.1, ease: "easeInOut" }
                : { duration: 0.2 }
            }
          />
        ))}
      </span>
    </div>
  );
}

export function ConsultationRoom({ appointmentId }: { appointmentId: string }) {
  const router = useRouter();
  const { ready, getAppointment, setStatus } = useAppointments();
  const { session } = useAuth();
  const { active: tourActive } = useWalkthrough();

  const appt = getAppointment(appointmentId);
  const doctor = appt ? getDoctor(appt.doctorId) : undefined;

  const isDoctorView = session?.role === "doctor";
  const backHref = isDoctorView ? "/dashboard" : "/portal";

  const script = React.useMemo(
    () => (doctor ? getLiveScript(doctor.specialty) : []),
    [doctor],
  );

  const [status, setStatus_] = React.useState<RecordingStatus>("idle");
  const [elapsed, setElapsed] = React.useState(0);
  const [turnIndex, setTurnIndex] = React.useState(0);
  const [wordIndex, setWordIndex] = React.useState(0);
  const [micOn, setMicOn] = React.useState(true);
  const [camOn, setCamOn] = React.useState(false);

  const complete = turnIndex >= script.length;

  const patientFirst = appt?.patientName.split(" ")[0] ?? "Patient";
  const doctorShort = doctor?.shortName ?? "Doctor";

  const speakerFor = React.useCallback(
    (role: string) => (role === "doctor" ? doctorShort : patientFirst),
    [doctorShort, patientFirst],
  );

  // Word-by-word streaming engine.
  React.useEffect(() => {
    if (status !== "recording" || turnIndex >= script.length) return;
    const words = script[turnIndex].text.split(" ");
    if (wordIndex < words.length) {
      const id = setTimeout(() => setWordIndex((w) => w + 1), 55 + Math.random() * 80);
      return () => clearTimeout(id);
    }
    const id = setTimeout(() => {
      setTurnIndex((t) => t + 1);
      setWordIndex(0);
    }, 480);
    return () => clearTimeout(id);
  }, [status, turnIndex, wordIndex, script]);

  // Auto-stop when the transcript finishes.
  React.useEffect(() => {
    if (status === "recording" && complete && script.length > 0) {
      setStatus_("stopped");
      toast.success("Transcription complete — summary ready");
    }
  }, [status, complete, script.length]);

  // Elapsed timer.
  React.useEffect(() => {
    if (status !== "recording") return;
    const id = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, [status]);

  // During the guided walkthrough, start recording automatically so the live
  // transcription is streaming when the tour reaches this screen.
  React.useEffect(() => {
    if (tourActive && status === "idle" && script.length > 0) {
      const id = setTimeout(() => setStatus_("recording"), 700);
      return () => clearTimeout(id);
    }
  }, [tourActive, status, script.length]);

  const revealed: RevealedTurn[] = React.useMemo(() => {
    const done = script.slice(0, turnIndex).map((t) => ({
      speaker: speakerFor(t.role),
      role: t.role,
      text: t.text,
    }));
    if (turnIndex < script.length && wordIndex > 0) {
      const cur = script[turnIndex];
      done.push({
        speaker: speakerFor(cur.role),
        role: cur.role,
        text: cur.text.split(" ").slice(0, wordIndex).join(" "),
      });
    }
    return done;
  }, [script, turnIndex, wordIndex, speakerFor]);

  const typing = status === "recording" && !complete;
  const activeRole = status === "recording" && !complete ? script[turnIndex]?.role : null;
  const started = status !== "idle";

  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!appt || !doctor) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background bg-app-radial p-6 text-center">
        <h1 className="text-lg font-semibold">Consultation not found</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          We couldn&apos;t find that appointment to start a consultation.
        </p>
        <Button onClick={() => router.push(backHref)}>
          <ArrowLeft />
          Go back
        </Button>
      </div>
    );
  }

  const handleStart = () => {
    if (status === "stopped") {
      setTurnIndex(0);
      setWordIndex(0);
      setElapsed(0);
    }
    setStatus_("recording");
    if (status === "idle") toast.success("Recording started");
  };

  const endConsultation = () => {
    setStatus(appt.id, "completed");
    router.push(`/consultation/summary/${appt.id}`);
  };

  return (
    <div className="flex min-h-dvh flex-col bg-background bg-app-radial">
      {/* Top bar */}
      <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center gap-3 border-b border-border/70 bg-background/80 px-3 backdrop-blur-xl sm:px-5">
        <Button variant="ghost" size="icon" onClick={() => router.push(backHref)} aria-label="Exit consultation">
          <ArrowLeft className="size-[1.15rem]" />
        </Button>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold leading-tight">
            {isDoctorView ? appt.patientName : doctor.fullName}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            Live consultation · {isDoctorView ? doctor.shortName : doctor.specialty}
          </p>
        </div>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <RecordingIndicator status={status} elapsed={elapsed} />
          <div className="hidden items-center gap-2 sm:flex">
            {status === "idle" && (
              <Button onClick={handleStart}>
                <span className="size-2.5 rounded-full bg-rose-500" />
                Start consultation
              </Button>
            )}
            {status === "recording" && (
              <Button variant="outline" onClick={() => setStatus_("paused")}>
                <Pause />
                Pause
              </Button>
            )}
            {status === "paused" && (
              <Button onClick={handleStart}>
                <Play />
                Resume
              </Button>
            )}
            {started && (
              <Button
                data-tour="end-consultation"
                variant={complete ? "default" : "destructive"}
                onClick={endConsultation}
                className={cn(complete && "shadow-elevated")}
              >
                {complete ? <Sparkles /> : <Square />}
                {complete ? "View AI summary" : "End consultation"}
              </Button>
            )}
          </div>
          <Button
            variant="destructive"
            size="icon"
            onClick={started ? endConsultation : () => router.push(backHref)}
            aria-label="End consultation"
            className="sm:hidden"
          >
            <PhoneOff className="size-[1.15rem]" />
          </Button>
        </div>
      </header>

      {/* Mobile controls */}
      <div className="flex items-center justify-center gap-2 border-b border-border/70 p-2 sm:hidden">
        {status === "idle" && (
          <Button size="sm" onClick={handleStart}>
            <span className="size-2.5 rounded-full bg-rose-500" />
            Start
          </Button>
        )}
        {status === "recording" && (
          <Button size="sm" variant="outline" onClick={() => setStatus_("paused")}>
            <Pause />
            Pause
          </Button>
        )}
        {status === "paused" && (
          <Button size="sm" onClick={handleStart}>
            <Play />
            Resume
          </Button>
        )}
        {started && (
          <Button size="sm" variant={complete ? "default" : "destructive"} onClick={endConsultation}>
            {complete ? <Sparkles /> : <Square />}
            {complete ? "Summary" : "End"}
          </Button>
        )}
      </div>

      {/* Content */}
      <main id="main-content" className="mx-auto w-full max-w-[104rem] flex-1 space-y-4 p-4">
        <div className="grid gap-4 xl:grid-cols-12">
          {/* Left: videos + controls */}
          <div className="space-y-4 xl:col-span-3">
            <VideoTile
              name={doctor.shortName}
              initials={doctor.initials}
              role="doctor"
              label={isDoctorView ? "You" : "Doctor"}
              speaking={activeRole === "doctor"}
              muted={isDoctorView ? !micOn : false}
            />
            <VideoTile
              name={patientFirst}
              initials={appt.patientInitials}
              role="patient"
              label={isDoctorView ? "Patient" : "You"}
              speaking={activeRole === "patient"}
              muted={!isDoctorView ? !micOn : false}
            />

            <Card className="flex items-center justify-center gap-2 p-2.5">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={micOn ? "outline" : "destructive"}
                    size="icon"
                    onClick={() => setMicOn((v) => !v)}
                    aria-label="Toggle microphone"
                  >
                    {micOn ? <Mic className="size-[1.15rem]" /> : <MicOff className="size-[1.15rem]" />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{micOn ? "Mute" : "Unmute"}</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={camOn ? "outline" : "secondary"}
                    size="icon"
                    onClick={() => setCamOn((v) => !v)}
                    aria-label="Toggle camera"
                  >
                    {camOn ? <Video className="size-[1.15rem]" /> : <VideoOff className="size-[1.15rem]" />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{camOn ? "Turn camera off" : "Turn camera on"}</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="destructive" size="icon" onClick={endConsultation} aria-label="End consultation">
                    <PhoneOff className="size-[1.15rem]" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>End consultation</TooltipContent>
              </Tooltip>
            </Card>
          </div>

          {/* Center: live transcription */}
          <div className="h-[32rem] xl:col-span-6 xl:h-[calc(100dvh-9.5rem)]">
            <LiveTranscript revealed={revealed} typing={typing} status={status} />
          </div>

          {/* Right: patient info */}
          <div className="xl:col-span-3">
            <Card className="flex h-full flex-col overflow-hidden">
              <div className="flex items-center gap-2 border-b border-border/70 px-4 py-3">
                <ClipboardList className="size-4 text-primary" />
                <h3 className="text-sm font-semibold">Patient information</h3>
              </div>
              <div className="space-y-5 overflow-y-auto p-4">
                <div className="flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-full bg-sky-500/15 text-sm font-semibold text-sky-600 dark:text-sky-400">
                    {appt.patientInitials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{appt.patientName}</p>
                    <p className="truncate text-xs text-muted-foreground">Patient</p>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Reason for visit
                  </p>
                  <p className="mt-1.5 text-sm">{appt.reason}</p>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Contact
                  </p>
                  {appt.patientEmail && (
                    <p className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Mail className="size-3.5" />
                      <span className="truncate">{appt.patientEmail}</span>
                    </p>
                  )}
                  {appt.patientPhone && (
                    <p className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Phone className="size-3.5" />
                      {appt.patientPhone}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between rounded-lg border border-border/70 p-3 text-sm">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <Wifi className="size-4" />
                    Connection
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
                    <span className="size-1.5 rounded-full bg-emerald-500" />
                    Stable
                  </span>
                </div>

                <div className="flex items-start gap-2 rounded-lg bg-primary-subtle/50 p-3 text-xs text-muted-foreground">
                  <Activity className="mt-0.5 size-3.5 shrink-0 text-primary" />
                  Speech is transcribed live. When you end the consultation, an AI
                  summary is generated automatically.
                </div>
              </div>
            </Card>
          </div>
        </div>

        <p className="pb-2 text-center text-xs text-muted-foreground">
          Simulated consultation for demonstration. Transcription is illustrative.
        </p>
      </main>
    </div>
  );
}
