/**
 * ============================================================================
 *  Guided walkthrough script.
 *
 *  An ordered list of steps that drives the interactive product tour. Each step
 *  optionally navigates to a route, signs in as a role, and spotlights an
 *  element (by its `data-tour` attribute) with a callout. The tour walks the
 *  real product screens end to end.
 * ============================================================================
 */

export interface WalkStep {
  id: string;
  /** Navigate here when the step becomes active. */
  route?: string;
  /** `data-tour` value of the element to spotlight (omit for a centered step). */
  target?: string;
  /** Instantly sign in as this role before showing the step. */
  auth?: "patient" | "doctor";
  eyebrow: string;
  title: string;
  body: string;
}

/** The appointment used to demonstrate the live consultation flow. */
export const WALKTHROUGH_APPOINTMENT_ID = "apt_demo_live";

export const walkSteps: WalkStep[] = [
  {
    id: "welcome",
    eyebrow: "Guided walkthrough",
    title: "Welcome to Meridian",
    body: "Let's walk through a real online consultation — from a patient booking a doctor, to the live AI transcription, to the summary. Use Next and Back to move at your own pace.",
  },
  {
    id: "browse",
    route: "/doctors",
    target: "doctor-grid",
    eyebrow: "Patient · Step 1",
    title: "Browse trusted doctors",
    body: "Patients start here — searching verified doctors by specialty and rating, and seeing who's available today. Each card links to a full profile.",
  },
  {
    id: "profile",
    route: "/doctors/doc_001",
    target: "booking-card",
    eyebrow: "Patient · Step 2",
    title: "Review the doctor & pick a time",
    body: "A doctor's profile shows their bio, experience, languages, reviews, consultation fee, and open time slots — everything needed to choose with confidence.",
  },
  {
    id: "book",
    route: "/doctors/doc_001/book",
    target: "slot-picker",
    eyebrow: "Patient · Step 3",
    title: "Book in a few clicks",
    body: "Booking is a simple three-step flow: choose a date and time, add a few details, and confirm. No phone calls, no paperwork.",
  },
  {
    id: "portal",
    route: "/portal",
    auth: "patient",
    target: "join-waiting",
    eyebrow: "Patient · Step 4",
    title: "The patient portal",
    body: "After booking, the patient's portal shows their upcoming consultation. At the scheduled time, they join the waiting room with one tap.",
  },
  {
    id: "waiting",
    route: "/consultation/apt_demo_live/waiting",
    target: "waiting-room",
    eyebrow: "Patient · Step 5",
    title: "A familiar waiting room",
    body: "Just like Zoom or Google Meet — a camera and microphone preview while the patient waits for the doctor to join. The visit starts automatically when they do.",
  },
  {
    id: "doctor-dashboard",
    route: "/dashboard",
    auth: "doctor",
    target: "patients-waiting",
    eyebrow: "Doctor · Step 6",
    title: "The doctor sees who's waiting",
    body: "Switching to the doctor's side: their dashboard surfaces patients currently waiting, today's schedule, and completed consultations. One click joins the call.",
  },
  {
    id: "transcription",
    route: "/consultation/apt_demo_live",
    target: "live-transcript",
    eyebrow: "Doctor · Step 7",
    title: "Live AI transcription",
    body: "This is the heart of the product. As the doctor and patient talk, the conversation is transcribed in real time — no note-taking required.",
  },
  {
    id: "end",
    route: "/consultation/apt_demo_live",
    target: "end-consultation",
    eyebrow: "Doctor · Step 8",
    title: "End the consultation",
    body: "When the visit is done, the doctor ends the consultation — and Meridian instantly generates a summary from the transcript.",
  },
  {
    id: "summary",
    route: "/consultation/summary/apt_demo_live",
    target: "summary",
    eyebrow: "Step 9",
    title: "An instant AI summary",
    body: "Both sides get a concise AI summary alongside the full transcript, which can be copied or downloaded. No SOAP notes or codes — just a clear record of the visit.",
  },
  {
    id: "history",
    route: "/dashboard/history",
    target: "history-list",
    eyebrow: "Step 10",
    title: "Everything is saved",
    body: "Every consultation is stored in history — searchable, with its transcript and summary a click away for both the doctor and the patient.",
  },
  {
    id: "finish",
    eyebrow: "That's the tour",
    title: "You've seen the full flow",
    body: "Book a doctor, meet in a secure video room, transcribe live, and get an AI summary. Explore freely from here — everything is fully interactive.",
  },
];
