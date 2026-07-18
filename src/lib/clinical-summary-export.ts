import type { ConsultationView } from "@/lib/consultation-content";

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Plain-text rendering of a consultation: header, AI summary, and the full
 * transcript. Used for both "Copy transcript" and "Download transcript".
 */
export function formatConsultationText(view: ConsultationView): string {
  const L: string[] = [];
  L.push("CONSULTATION TRANSCRIPT & AI SUMMARY");
  L.push("=====================================");
  L.push(`Patient:   ${view.patientName}`);
  L.push(`Doctor:    ${view.doctorName} · ${view.specialty}`);
  L.push(`Date:      ${fmtDate(view.dateISO)}`);
  L.push(`Format:    Online video consultation · ${view.durationMinutes} min`);
  L.push(`Reason:    ${view.reason}`);
  L.push(`AI model:  ${view.summary.model} · ${Math.round(view.summary.confidence * 100)}% confidence`);
  L.push("");
  L.push("AI SUMMARY");
  L.push("----------");
  L.push(view.summary.overview);
  if (view.summary.keyPoints.length) {
    L.push("");
    L.push("Key points:");
    view.summary.keyPoints.forEach((p) => L.push(`  - ${p}`));
  }
  if (view.summary.assessment) {
    L.push("");
    L.push(`Assessment: ${view.summary.assessment}`);
  }
  if (view.summary.plan) {
    L.push("");
    L.push(`Plan: ${view.summary.plan}`);
  }
  L.push("");
  L.push("FULL TRANSCRIPT");
  L.push("---------------");
  view.transcript.forEach((turn) => {
    L.push(`[${turn.t}] ${turn.speaker}:`);
    L.push(`  ${turn.text}`);
  });
  L.push("");
  L.push("Simulated AI transcription for demonstration purposes only.");
  return L.join("\n");
}

/** Trigger a client-side download of the transcript as a .txt file. */
export function downloadConsultationText(view: ConsultationView): void {
  const text = formatConsultationText(view);
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  const safeName = view.patientName.replace(/\s+/g, "-");
  link.download = `Consultation-${safeName}-${view.dateISO.slice(0, 10)}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
