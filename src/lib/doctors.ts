/**
 * ============================================================================
 *  Client-safe doctor directory for the telehealth product.
 *
 *  Wraps the seeded `doctors.json` with the presentation fields the booking
 *  experience needs: consultation fee, "available today", generated time
 *  slots, and mock patient reviews. Deterministic so the UI is stable across
 *  renders. No backend.
 * ============================================================================
 */

import doctorsJson from "@/data/doctors.json";
import type { Doctor } from "@/lib/types";

const rawDoctors = doctorsJson as unknown as Doctor[];

/** Consultation fee per doctor (mock, USD). */
const FEES: Record<string, number> = {
  doc_001: 180,
  doc_002: 150,
  doc_003: 200,
  doc_004: 220,
  doc_005: 120,
};

/** Short, patient-friendly focus areas per specialty. */
const FOCUS: Record<string, string> = {
  Cardiology: "Heart health, blood pressure, palpitations & chest discomfort",
  Endocrinology: "Diabetes, thyroid, hormones & metabolic health",
  Neurology: "Headaches, migraines, dizziness & nerve concerns",
  Oncology: "Cancer screening, surveillance & survivorship care",
  "Internal Medicine": "General health concerns, chronic conditions & check-ins",
};

export interface DoctorSummary {
  id: string;
  fullName: string;
  shortName: string;
  firstName: string;
  specialty: string;
  credentials: string;
  yearsExperience: number;
  languages: string[];
  rating: number;
  reviewCount: number;
  initials: string;
  avatarColor: string;
  bio: string;
  education: string;
  fee: number;
  focus: string;
  availableToday: boolean;
}

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

function toSummary(d: Doctor): DoctorSummary {
  return {
    id: d.id,
    fullName: d.fullName,
    shortName: d.shortName,
    firstName: d.firstName,
    specialty: d.specialty,
    credentials: d.credentials,
    yearsExperience: d.yearsExperience,
    languages: d.languages,
    rating: d.rating,
    reviewCount: d.reviewCount,
    initials: d.initials,
    avatarColor: d.avatarColor,
    bio: d.bio,
    education: d.education,
    fee: FEES[d.id] ?? 150,
    focus: FOCUS[d.specialty] ?? "General consultations",
    // Most doctors are available today; a couple are not, for realism.
    availableToday: d.onCall || hash(d.id) % 5 !== 0,
  };
}

export const doctors: DoctorSummary[] = rawDoctors.map(toSummary);

export const getDoctor = (id: string): DoctorSummary | undefined =>
  doctors.find((d) => d.id === id);

export const specialties: string[] = Array.from(
  new Set(doctors.map((d) => d.specialty)),
).sort();

/* -------------------------------------------------------------------------- */
/*  Time slots                                                                */
/* -------------------------------------------------------------------------- */

export interface TimeSlot {
  time: string; // "HH:mm"
  label: string; // "9:00 AM"
  available: boolean;
}

const SLOT_TIMES = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
];

function toLabel(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, "0")} ${period}`;
}

/** Deterministic slot availability for a doctor on a given date (YYYY-MM-DD). */
export function generateSlots(doctorId: string, dateKey: string): TimeSlot[] {
  return SLOT_TIMES.map((time) => {
    const seed = hash(`${doctorId}-${dateKey}-${time}`);
    return {
      time,
      label: toLabel(time),
      // ~65% of slots are available.
      available: seed % 100 >= 35,
    };
  });
}

/* -------------------------------------------------------------------------- */
/*  Reviews                                                                   */
/* -------------------------------------------------------------------------- */

export interface DoctorReview {
  id: string;
  author: string;
  initials: string;
  rating: number;
  when: string;
  text: string;
}

const REVIEW_POOL: { text: string; rating: number }[] = [
  {
    text: "Took the time to listen and explained everything clearly. The video call was smooth and I never felt rushed.",
    rating: 5,
  },
  {
    text: "Very knowledgeable and reassuring. Loved that I got a written summary right after the consultation.",
    rating: 5,
  },
  {
    text: "Punctual and professional. Answered all my questions and followed up with clear next steps.",
    rating: 4,
  },
  {
    text: "Great experience overall. Booking was easy and the consultation felt personal despite being online.",
    rating: 5,
  },
  {
    text: "Thoughtful and patient. The transcript afterward helped me remember the advice given.",
    rating: 4,
  },
];

const REVIEW_AUTHORS = [
  ["Marcus R.", "MR"],
  ["Sofia A.", "SA"],
  ["Daniel K.", "DK"],
  ["Priya N.", "PN"],
  ["Emily T.", "ET"],
  ["Omar H.", "OH"],
];

const WHENS = ["2 weeks ago", "1 month ago", "3 months ago", "last week"];

export function getReviews(doctorId: string): DoctorReview[] {
  const base = hash(doctorId);
  const count = 3;
  return Array.from({ length: count }, (_, i) => {
    const pool = REVIEW_POOL[(base + i * 2) % REVIEW_POOL.length];
    const [author, initials] = REVIEW_AUTHORS[(base + i) % REVIEW_AUTHORS.length];
    return {
      id: `${doctorId}-rev-${i}`,
      author,
      initials,
      rating: pool.rating,
      when: WHENS[(base + i) % WHENS.length],
      text: pool.text,
    };
  });
}
