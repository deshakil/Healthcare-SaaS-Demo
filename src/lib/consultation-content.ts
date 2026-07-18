/**
 * ============================================================================
 *  Consultation content resolver.
 *
 *  Turns an appointment into a full consultation view: the complete transcript
 *  plus the AI summary. Two sources:
 *    • Seeded history (appointment.contentId) → the original recorded
 *      transcript + summary from consultations.json.
 *    • Live / booked consultations → a simulated script (by specialty),
 *      relabeled to the appointment's participants, with a generated summary.
 *
 *  This module imports the heavy transcript dataset, so it must only be used
 *  from the consultation summary route (route-level code splitting keeps it
 *  out of the shared bundle).
 * ============================================================================
 */

import consultationsJson from "@/data/consultations.json";
import { getDoctor } from "@/lib/doctors";
import {
  generateSummary,
  getLiveScript,
  type GeneratedSummary,
} from "@/lib/consultation-scripts";
import type { Appointment } from "@/components/providers/appointments-provider";
import type { Consultation } from "@/lib/types";

const consultations = consultationsJson as unknown as Consultation[];
const consultationById = new Map(consultations.map((c) => [c.id, c]));

export interface TranscriptTurn {
  speaker: string;
  role: string;
  t: string;
  text: string;
}

export interface ConsultationView {
  appointmentId: string;
  doctorName: string;
  doctorShort: string;
  doctorInitials: string;
  specialty: string;
  patientName: string;
  patientInitials: string;
  patientFirstName: string;
  reason: string;
  dateISO: string;
  durationMinutes: number;
  transcript: TranscriptTurn[];
  summary: GeneratedSummary;
  wordCount: number;
  speakerCount: number;
}

function fmtTime(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function withStats(view: Omit<ConsultationView, "wordCount" | "speakerCount">): ConsultationView {
  const wordCount = view.transcript.reduce(
    (sum, t) => sum + t.text.trim().split(/\s+/).filter(Boolean).length,
    0,
  );
  const speakerCount = new Set(view.transcript.map((t) => t.speaker)).size;
  return { ...view, wordCount, speakerCount };
}

/** Build the full consultation view for an appointment. */
export function resolveConsultationView(appt: Appointment): ConsultationView {
  const doctor = getDoctor(appt.doctorId);
  const doctorName = doctor?.fullName ?? "Your doctor";
  const doctorShort = doctor?.shortName ?? "Your doctor";
  const doctorInitials = doctor?.initials ?? "DR";
  const specialty = doctor?.specialty ?? "General";
  const patientFirstName = appt.patientName.split(" ")[0];

  // Seeded history → use the original recorded content.
  const seed = appt.contentId ? consultationById.get(appt.contentId) : undefined;
  if (seed) {
    return withStats({
      appointmentId: appt.id,
      doctorName,
      doctorShort,
      doctorInitials,
      specialty,
      patientName: appt.patientName,
      patientInitials: appt.patientInitials,
      patientFirstName,
      reason: appt.reason,
      dateISO: appt.dateISO,
      durationMinutes: appt.durationMinutes,
      transcript: seed.transcript.map((t) => ({
        speaker: t.speaker,
        role: t.role,
        t: t.t,
        text: t.text,
      })),
      summary: {
        overview: seed.aiSummary.overview,
        keyPoints: seed.aiSummary.keyPoints,
        assessment: seed.aiSummary.assessment,
        plan: seed.aiSummary.plan,
        sentiment: seed.aiSummary.sentiment,
        confidence: seed.aiSummary.confidence,
        model: seed.aiSummary.model,
      },
    });
  }

  // Live / booked consultation → simulated script, relabeled + summarized.
  const script = getLiveScript(specialty);
  const step = Math.max(18, Math.floor((appt.durationMinutes * 60) / script.length));
  const transcript: TranscriptTurn[] = script.map((turn, i) => ({
    speaker: turn.role === "doctor" ? doctorShort : patientFirstName,
    role: turn.role,
    t: fmtTime(7 + i * step),
    text: turn.text,
  }));

  return withStats({
    appointmentId: appt.id,
    doctorName,
    doctorShort,
    doctorInitials,
    specialty,
    patientName: appt.patientName,
    patientInitials: appt.patientInitials,
    patientFirstName,
    reason: appt.reason,
    dateISO: appt.dateISO,
    durationMinutes: appt.durationMinutes,
    transcript,
    summary: generateSummary({
      patientFirstName,
      doctorShort,
      specialty,
      reason: appt.reason,
      durationMinutes: appt.durationMinutes,
    }),
  });
}
