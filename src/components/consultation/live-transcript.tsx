"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { AudioLines, Radio } from "lucide-react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type RecordingStatus = "idle" | "recording" | "paused" | "stopped";

export interface RevealedTurn {
  speaker: string;
  role: string;
  text: string;
}

const roleStyles: Record<string, { dot: string; bubble: string }> = {
  doctor: {
    dot: "bg-primary",
    bubble: "bg-primary-subtle/60 border-primary/15",
  },
  patient: {
    dot: "bg-sky-500",
    bubble: "bg-muted/70 border-border/70",
  },
  nurse: {
    dot: "bg-violet-500",
    bubble: "bg-violet-50/60 border-violet-500/15 dark:bg-violet-500/5",
  },
  system: {
    dot: "bg-slate-400",
    bubble: "bg-muted/50 border-border/70",
  },
};

export function LiveTranscript({
  revealed,
  typing,
  status,
}: {
  revealed: RevealedTurn[];
  typing: boolean;
  status: RecordingStatus;
}) {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const bottomRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [revealed, typing]);

  const isRecording = status === "recording";

  return (
    <Card data-tour="live-transcript" className="flex h-full flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
        <div className="flex items-center gap-2">
          <AudioLines className="size-4 text-primary" />
          <h3 className="text-sm font-semibold">Live transcription</h3>
        </div>
        <div
          className={cn(
            "flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[0.6875rem] font-medium",
            isRecording
              ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
              : "bg-muted text-muted-foreground",
          )}
        >
          <Radio className="size-3" />
          {isRecording
            ? "Transcribing"
            : status === "paused"
              ? "Paused"
              : status === "stopped"
                ? "Ended"
                : "Standby"}
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4">
        {revealed.length === 0 ? (
          <div className="flex h-full min-h-64 flex-col items-center justify-center gap-3 text-center">
            <div className="relative flex size-16 items-center justify-center">
              {status === "recording" && (
                <motion.span
                  className="absolute inset-0 rounded-full bg-primary/20"
                  animate={{ scale: [1, 1.3, 1], opacity: [0.6, 0, 0.6] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              )}
              <span className="relative flex size-14 items-center justify-center rounded-full bg-primary-subtle text-primary">
                <AudioLines className="size-6" />
              </span>
            </div>
            <div>
              <p className="text-sm font-medium">
                {status === "idle"
                  ? "Ready to transcribe"
                  : "Listening for speech…"}
              </p>
              <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                Press <span className="font-medium text-foreground">Start recording</span>{" "}
                to begin live transcription of the consultation.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {revealed.map((turn, i) => {
              const style = roleStyles[turn.role] ?? roleStyles.system;
              const isLast = i === revealed.length - 1;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="flex flex-col gap-1"
                >
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                    <span className={cn("size-1.5 rounded-full", style.dot)} />
                    {turn.speaker}
                  </span>
                  <p
                    className={cn(
                      "rounded-xl border px-3.5 py-2.5 text-sm leading-relaxed",
                      style.bubble,
                    )}
                  >
                    {turn.text}
                    {isLast && typing && isRecording && (
                      <motion.span
                        className="ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 bg-primary"
                        animate={{ opacity: [1, 0] }}
                        transition={{ duration: 0.7, repeat: Infinity }}
                      />
                    )}
                  </p>
                </motion.div>
              );
            })}
            <div ref={bottomRef} />
          </div>
        )}
      </div>
    </Card>
  );
}
