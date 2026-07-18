"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Activity,
  Loader2,
  Mic,
  MicOff,
  PhoneOff,
  Video,
  VideoOff,
  Wifi,
} from "lucide-react";

import { useAppointments } from "@/components/providers/appointments-provider";
import { useAuth } from "@/components/providers/auth-provider";
import { useWalkthrough } from "@/components/providers/walkthrough-provider";
import { getDoctor } from "@/lib/doctors";
import { cn } from "@/lib/utils";

type Connection = "connecting" | "connected" | "joining";

export function WaitingRoom({ appointmentId }: { appointmentId: string }) {
  const router = useRouter();
  const { ready, getAppointment, setStatus } = useAppointments();
  const { session } = useAuth();
  const { active: tourActive } = useWalkthrough();

  const appt = getAppointment(appointmentId);
  const doctor = appt ? getDoctor(appt.doctorId) : undefined;

  const [micOn, setMicOn] = React.useState(true);
  const [camOn, setCamOn] = React.useState(false);
  const [connection, setConnection] = React.useState<Connection>("connecting");

  const backHref = session?.role === "patient" ? "/portal" : "/dashboard";

  // Mark the patient as waiting.
  React.useEffect(() => {
    if (ready && appt && appt.status === "scheduled") {
      setStatus(appt.id, "waiting");
    }
  }, [ready, appt, setStatus]);

  // Simulate connection + the doctor joining, then enter the consultation.
  // During the guided walkthrough the tour drives navigation, so we only show
  // the "connected" state and let the presenter advance manually.
  React.useEffect(() => {
    if (!ready || !appt || !doctor) return;
    const t1 = setTimeout(() => setConnection("connected"), 1800);
    if (tourActive) {
      return () => clearTimeout(t1);
    }
    const t2 = setTimeout(() => {
      setConnection("joining");
      setStatus(appt.id, "in-progress");
      toast.success(`${doctor.shortName} has joined the call`);
    }, 6500);
    const t3 = setTimeout(() => {
      router.replace(`/consultation/${appt.id}`);
    }, 8200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, appt?.id, doctor?.id, tourActive]);

  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-slate-950 text-slate-300">
        <Loader2 className="size-6 animate-spin" />
      </div>
    );
  }

  if (!appt || !doctor) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-slate-950 p-6 text-center text-slate-200">
        <h1 className="text-lg font-semibold">Consultation not found</h1>
        <p className="max-w-sm text-sm text-slate-400">
          We couldn&apos;t find that appointment. Head back and try again.
        </p>
        <button
          onClick={() => router.push(backHref)}
          className="rounded-lg bg-white/10 px-4 py-2 text-sm font-medium hover:bg-white/20"
        >
          Go back
        </button>
      </div>
    );
  }

  const patientName = appt.patientName.split(" ")[0];
  const connectionMeta = {
    connecting: { label: "Connecting…", tone: "text-amber-300", dot: "bg-amber-400" },
    connected: { label: "Connected", tone: "text-emerald-300", dot: "bg-emerald-400" },
    joining: { label: "Doctor joining", tone: "text-emerald-300", dot: "bg-emerald-400" },
  }[connection];

  return (
    <div className="flex min-h-dvh flex-col bg-gradient-to-b from-slate-900 to-slate-950 text-slate-100">
      {/* Top bar */}
      <header className="flex h-14 items-center gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-primary/70 text-white">
            <Activity className="size-4" strokeWidth={2.5} />
          </span>
          <span className="text-sm font-semibold">Waiting room</span>
        </div>
        <div className="ml-auto flex items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 text-xs">
          <span className="relative flex size-2">
            <span className={cn("absolute inline-flex size-full animate-ping rounded-full opacity-75", connectionMeta.dot)} />
            <span className={cn("relative inline-flex size-2 rounded-full", connectionMeta.dot)} />
          </span>
          <Wifi className="size-3.5 text-slate-400" />
          <span className={connectionMeta.tone}>{connectionMeta.label}</span>
        </div>
      </header>

      {/* Stage */}
      <main className="mx-auto flex w-full max-w-[70rem] flex-1 flex-col gap-5 px-4 py-6 sm:px-6 lg:flex-row lg:items-center">
        {/* Self view */}
        <div className="flex-1">
          <div data-tour="waiting-room" className="relative aspect-video overflow-hidden rounded-2xl border border-white/10 bg-slate-800/60 shadow-2xl">
            {camOn ? (
              <div className="absolute inset-0 bg-gradient-to-br from-sky-500/25 via-slate-700/40 to-slate-900" />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="flex size-24 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-sky-400 text-3xl font-semibold text-white shadow-lg">
                  {appt.patientInitials}
                </span>
              </div>
            )}
            <div className="absolute inset-x-3 bottom-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5 rounded-md bg-black/50 px-2 py-1 text-xs font-medium backdrop-blur-sm">
                {micOn ? <Mic className="size-3.5" /> : <MicOff className="size-3.5 text-rose-300" />}
                {patientName} (You)
              </span>
              {!camOn && (
                <span className="rounded-md bg-black/50 px-2 py-1 text-[0.6875rem] text-slate-300 backdrop-blur-sm">
                  Camera off
                </span>
              )}
            </div>
          </div>

          {/* Controls */}
          <div className="mt-4 flex items-center justify-center gap-3">
            <button
              onClick={() => setMicOn((v) => !v)}
              className={cn(
                "flex size-12 items-center justify-center rounded-full transition-colors",
                micOn ? "bg-white/10 hover:bg-white/20" : "bg-rose-500 hover:bg-rose-600",
              )}
              aria-label={micOn ? "Mute microphone" : "Unmute microphone"}
            >
              {micOn ? <Mic className="size-5" /> : <MicOff className="size-5" />}
            </button>
            <button
              onClick={() => setCamOn((v) => !v)}
              className={cn(
                "flex size-12 items-center justify-center rounded-full transition-colors",
                camOn ? "bg-white/10 hover:bg-white/20" : "bg-white/10 hover:bg-white/20",
              )}
              aria-label={camOn ? "Turn camera off" : "Turn camera on"}
            >
              {camOn ? <Video className="size-5" /> : <VideoOff className="size-5" />}
            </button>
            <button
              onClick={() => router.push(backHref)}
              className="flex h-12 items-center gap-2 rounded-full bg-rose-500 px-5 text-sm font-medium transition-colors hover:bg-rose-600"
            >
              <PhoneOff className="size-5" />
              Leave
            </button>
          </div>
        </div>

        {/* Waiting status */}
        <div className="w-full lg:w-80">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <span
                className="flex size-12 items-center justify-center rounded-2xl text-base font-semibold text-white"
                style={{ backgroundColor: doctor.avatarColor }}
              >
                {doctor.initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{doctor.fullName}</p>
                <p className="truncate text-xs text-slate-400">{doctor.specialty}</p>
              </div>
            </div>

            <div className="mt-6 flex flex-col items-center text-center">
              {connection === "joining" ? (
                <>
                  <div className="flex size-14 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
                    <Video className="size-6" />
                  </div>
                  <p className="mt-3 text-sm font-medium text-emerald-300">
                    {doctor.shortName} is ready
                  </p>
                  <p className="mt-1 text-xs text-slate-400">Entering your consultation…</p>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-1.5">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="size-2.5 rounded-full bg-primary"
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
                      />
                    ))}
                  </div>
                  <p className="mt-3 text-sm font-medium">
                    Waiting for {doctor.shortName} to join…
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Your consultation will begin automatically.
                  </p>
                </>
              )}
            </div>

            <div className="mt-6 space-y-2 border-t border-white/10 pt-5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Scheduled</span>
                <span className="font-medium">
                  {new Date(appt.dateISO).toLocaleTimeString("en-US", {
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Reason</span>
                <span className="max-w-[10rem] truncate text-right font-medium">{appt.reason}</span>
              </div>
            </div>
          </div>

          <p className="mt-4 text-center text-xs text-slate-500">
            Simulated video call for demonstration.
          </p>
        </div>
      </main>
    </div>
  );
}
