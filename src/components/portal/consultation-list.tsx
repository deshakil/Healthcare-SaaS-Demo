"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { FileText, MessageSquareText, Stethoscope } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Appointment } from "@/components/providers/appointments-provider";
import { getDoctor } from "@/lib/doctors";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function ConsultationList({
  appointments,
  title,
  description,
}: {
  appointments: Appointment[];
  title: string;
  description?: string;
}) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-border/70 pb-4">
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>

      {appointments.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 p-10 text-center">
          <FileText className="size-6 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">No past consultations yet.</p>
        </div>
      ) : (
        <ul className="divide-y divide-border/70">
          {appointments.map((c, i) => {
            const doctor = getDoctor(c.doctorId);
            return (
              <motion.li
                key={c.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03, duration: 0.25 }}
                className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center"
              >
                <span
                  className="flex size-10 shrink-0 items-center justify-center rounded-xl text-sm font-semibold text-white"
                  style={{ backgroundColor: doctor?.avatarColor ?? "#0d9488" }}
                  aria-hidden
                >
                  {doctor?.initials ?? "DR"}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {doctor?.shortName ?? "Doctor"}{" "}
                    <span className="font-normal text-muted-foreground">
                      · {doctor?.specialty}
                    </span>
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {formatDate(c.dateISO)} · {c.reason}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/consultation/summary/${c.id}`}>
                      <FileText />
                      Summary
                    </Link>
                  </Button>
                  <Button variant="ghost" size="sm" asChild className="text-primary">
                    <Link href={`/consultation/summary/${c.id}#transcript`}>
                      <MessageSquareText />
                      Transcript
                    </Link>
                  </Button>
                </div>
              </motion.li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
