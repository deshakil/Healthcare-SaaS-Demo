"use client";

import { motion } from "framer-motion";
import { Mic, MicOff, VideoOff } from "lucide-react";

import { cn } from "@/lib/utils";

/** Simulated video tile. Shows an animated "audio" state when speaking. */
export function VideoTile({
  name,
  initials,
  role,
  label,
  speaking = false,
  muted = false,
  cameraOff = true,
  className,
}: {
  name: string;
  initials: string;
  role: "doctor" | "patient";
  label: string;
  speaking?: boolean;
  muted?: boolean;
  cameraOff?: boolean;
  className?: string;
}) {
  const gradient =
    role === "doctor"
      ? "from-primary/25 via-primary/10 to-transparent"
      : "from-sky-500/25 via-sky-500/10 to-transparent";
  const avatarGradient =
    role === "doctor"
      ? "from-primary to-primary/70"
      : "from-sky-500 to-sky-400";

  return (
    <div
      className={cn(
        "relative aspect-video overflow-hidden rounded-xl border bg-slate-900 transition-all duration-300",
        speaking ? "border-emerald-400 ring-2 ring-emerald-400/40" : "border-border/70",
        className,
      )}
    >
      {/* simulated video backdrop */}
      <div className={cn("absolute inset-0 bg-gradient-to-br", gradient)} />
      <div
        aria-hidden
        className="absolute inset-0 opacity-40 [background:radial-gradient(30rem_20rem_at_50%_-20%,rgba(255,255,255,0.15),transparent)]"
      />

      {/* avatar / camera-off state */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative">
          {speaking && (
            <motion.span
              className="absolute inset-0 -m-2 rounded-full bg-emerald-400/30"
              animate={{ scale: [1, 1.25, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            />
          )}
          <div
            className={cn(
              "relative flex size-16 items-center justify-center rounded-full bg-gradient-to-br text-xl font-semibold text-white shadow-lg",
              avatarGradient,
            )}
          >
            {initials}
          </div>
        </div>
      </div>

      {/* top-right status */}
      <div className="absolute right-2.5 top-2.5 flex items-center gap-1.5">
        {cameraOff && (
          <span className="flex items-center gap-1 rounded-md bg-black/40 px-1.5 py-0.5 text-[0.625rem] font-medium text-white/80 backdrop-blur-sm">
            <VideoOff className="size-3" />
          </span>
        )}
      </div>

      {/* bottom label + audio bars */}
      <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 rounded-md bg-black/45 px-2 py-1 text-xs font-medium text-white backdrop-blur-sm">
          {muted ? (
            <MicOff className="size-3 text-rose-300" />
          ) : (
            <Mic className="size-3 text-white/80" />
          )}
          {name}
          <span className="hidden text-white/60 sm:inline">· {label}</span>
        </span>

        {speaking && !muted && (
          <span className="flex items-end gap-0.5 rounded-md bg-black/45 px-2 py-1.5 backdrop-blur-sm">
            {[0, 1, 2, 3].map((i) => (
              <motion.span
                key={i}
                className="w-0.5 rounded-full bg-emerald-400"
                animate={{ height: [4, 12, 6, 14, 4] }}
                transition={{
                  duration: 0.9,
                  repeat: Infinity,
                  delay: i * 0.12,
                  ease: "easeInOut",
                }}
              />
            ))}
          </span>
        )}
      </div>
    </div>
  );
}
