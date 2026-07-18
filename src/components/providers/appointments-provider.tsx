"use client";

/**
 * ============================================================================
 *  Appointments store — the spine of the telehealth prototype.
 *
 *  A fully client-side, localStorage-backed "database" of appointments. It
 *  seeds a realistic schedule from the mock data, lets patients book new
 *  consultations, and tracks the lifecycle of each appointment:
 *
 *    scheduled → waiting → in-progress → completed
 *
 *  There is NO backend. Everything persists locally so the full patient and
 *  doctor journeys work end-to-end across page loads.
 * ============================================================================
 */

import * as React from "react";

import appointmentsJson from "@/data/appointments.json";
import consultationsIndexJson from "@/data/consultations-index.json";
import doctorsJson from "@/data/doctors.json";
import patientsJson from "@/data/patients.json";
import { DEMO_PATIENT_ID } from "@/lib/auth/mock-users";

const STORAGE_KEY = "meridian:appointments:v3";

export type AppointmentStatus =
  | "scheduled"
  | "waiting"
  | "in-progress"
  | "completed"
  | "cancelled";

export interface Appointment {
  id: string;
  doctorId: string;
  patientId?: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  patientInitials: string;
  reason: string;
  dateISO: string;
  time: string; // "HH:mm"
  status: AppointmentStatus;
  /** Seed consultation id providing the transcript + summary content (history). */
  contentId?: string;
  durationMinutes: number;
  source: "seed" | "booked";
  /** Belongs to the signed-in demo patient. */
  mine: boolean;
}

export interface BookingInput {
  doctorId: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  reason: string;
  dateISO: string;
  time: string;
}

interface IndexRow {
  id: string;
  patientId: string;
  doctorId: string;
  date: string;
  durationMinutes: number;
  type: string;
  chiefComplaint: string;
  overview: string;
  sentiment: string;
  confidence: number;
}

interface RawAppointment {
  id: string;
  patientId: string;
  doctorId: string;
  dayOffset: number;
  startTime: string;
  durationMinutes: number;
  reason: string;
}

interface RawPatient {
  id: string;
  fullName: string;
  initials: string;
  email: string;
  phone: string;
}

interface RawDoctor {
  id: string;
}

const index = consultationsIndexJson as unknown as IndexRow[];
const rawAppointments = appointmentsJson as unknown as RawAppointment[];
const rawPatients = patientsJson as unknown as RawPatient[];
const rawDoctors = doctorsJson as unknown as RawDoctor[];

const patientsById = new Map(rawPatients.map((p) => [p.id, p]));

function initialsFromName(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function hhmm(iso: string) {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

/** Build the seeded appointment set relative to "now". */
function buildSeed(): Appointment[] {
  const now = Date.now();
  const out: Appointment[] = [];

  // Completed consultations → history for both doctors and patients.
  for (const ci of index) {
    const p = patientsById.get(ci.patientId);
    out.push({
      id: `apt_${ci.id}`,
      doctorId: ci.doctorId,
      patientId: ci.patientId,
      patientName: p?.fullName ?? "Patient",
      patientEmail: p?.email ?? "",
      patientPhone: p?.phone ?? "",
      patientInitials: p?.initials ?? "?",
      reason: ci.chiefComplaint,
      dateISO: ci.date,
      time: hhmm(ci.date),
      status: "completed",
      contentId: ci.id,
      durationMinutes: ci.durationMinutes,
      source: "seed",
      mine: ci.patientId === DEMO_PATIENT_ID,
    });
  }

  // Scheduled today + upcoming from the seeded schedule.
  const knownDoctors = new Set(rawDoctors.map((d) => d.id));
  for (const a of rawAppointments.filter((x) => x.dayOffset >= 0 && knownDoctors.has(x.doctorId))) {
    const p = patientsById.get(a.patientId);
    const d = new Date(now + a.dayOffset * 86_400_000);
    const [hh, mm] = a.startTime.split(":").map(Number);
    d.setHours(hh, mm, 0, 0);
    out.push({
      id: `apt_${a.id}`,
      doctorId: a.doctorId,
      patientId: a.patientId,
      patientName: p?.fullName ?? "Patient",
      patientEmail: p?.email ?? "",
      patientPhone: p?.phone ?? "",
      patientInitials: p?.initials ?? "?",
      reason: a.reason,
      dateISO: d.toISOString(),
      time: a.startTime,
      status: "scheduled",
      durationMinutes: a.durationMinutes,
      source: "seed",
      mine: a.patientId === DEMO_PATIENT_ID,
    });
  }

  // Guaranteed joinable demo appointment: the demo patient with Dr. Moreau,
  // today, a few minutes out — so "Join Waiting Room" always works and the
  // doctor always has a patient to see.
  const soon = new Date(now + 12 * 60_000);
  const demoPatient = patientsById.get(DEMO_PATIENT_ID);
  out.push({
    id: "apt_demo_live",
    doctorId: "doc_001",
    patientId: DEMO_PATIENT_ID,
    patientName: demoPatient?.fullName ?? "Priya Nair",
    patientEmail: demoPatient?.email ?? "priya.nair@example.com",
    patientPhone: demoPatient?.phone ?? "(790) 555-5127",
    patientInitials: demoPatient?.initials ?? "PN",
    reason: "Follow-up: recurring headaches and fatigue",
    dateISO: soon.toISOString(),
    time: hhmm(soon.toISOString()),
    status: "scheduled",
    durationMinutes: 20,
    source: "seed",
    mine: true,
  });

  return out;
}

interface StoredState {
  generatedDay: string;
  appointments: Appointment[];
}

function load(): Appointment[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = buildSeed();
      persist(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw) as StoredState;
    // Re-seed if the demo has rolled over to a new day, preserving bookings.
    if (parsed.generatedDay !== todayKey()) {
      const booked = parsed.appointments.filter((a) => a.source === "booked");
      const merged = [...buildSeed(), ...booked];
      persist(merged);
      return merged;
    }
    return parsed.appointments;
  } catch {
    const seeded = buildSeed();
    persist(seeded);
    return seeded;
  }
}

function persist(appointments: Appointment[]) {
  if (typeof window === "undefined") return;
  const state: StoredState = { generatedDay: todayKey(), appointments };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

interface AppointmentsContextValue {
  ready: boolean;
  appointments: Appointment[];
  getAppointment: (id: string) => Appointment | undefined;
  book: (input: BookingInput) => Appointment;
  setStatus: (
    id: string,
    status: AppointmentStatus,
    patch?: Partial<Appointment>,
  ) => void;
  doctorAppointments: (doctorId: string) => Appointment[];
  patientAppointments: () => Appointment[];
}

const AppointmentsContext = React.createContext<AppointmentsContextValue | null>(null);

export function AppointmentsProvider({ children }: { children: React.ReactNode }) {
  const [appointments, setAppointments] = React.useState<Appointment[]>([]);
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    setAppointments(load());
    setReady(true);
  }, []);

  const update = React.useCallback((next: Appointment[]) => {
    setAppointments(next);
    persist(next);
  }, []);

  const getAppointment = React.useCallback(
    (id: string) => appointments.find((a) => a.id === id),
    [appointments],
  );

  const book = React.useCallback(
    (input: BookingInput): Appointment => {
      const appt: Appointment = {
        id: `apt_bk_${Date.now().toString(36)}`,
        doctorId: input.doctorId,
        patientName: input.patientName,
        patientEmail: input.patientEmail,
        patientPhone: input.patientPhone,
        patientInitials: initialsFromName(input.patientName),
        reason: input.reason,
        dateISO: input.dateISO,
        time: input.time,
        status: "scheduled",
        durationMinutes: 20,
        source: "booked",
        mine: true,
      };
      setAppointments((prev) => {
        const next = [...prev, appt];
        persist(next);
        return next;
      });
      return appt;
    },
    [],
  );

  const setStatus = React.useCallback(
    (id: string, status: AppointmentStatus, patch?: Partial<Appointment>) => {
      setAppointments((prev) => {
        const next = prev.map((a) =>
          a.id === id ? { ...a, status, ...patch } : a,
        );
        persist(next);
        return next;
      });
    },
    [],
  );

  const doctorAppointments = React.useCallback(
    (doctorId: string) => appointments.filter((a) => a.doctorId === doctorId),
    [appointments],
  );

  const patientAppointments = React.useCallback(
    () => appointments.filter((a) => a.mine),
    [appointments],
  );

  const value = React.useMemo(
    () => ({
      ready,
      appointments,
      getAppointment,
      book,
      setStatus,
      doctorAppointments,
      patientAppointments,
    }),
    [ready, appointments, getAppointment, book, setStatus, doctorAppointments, patientAppointments],
  );

  return (
    <AppointmentsContext.Provider value={value}>
      {children}
    </AppointmentsContext.Provider>
  );
}

export function useAppointments() {
  const ctx = React.useContext(AppointmentsContext);
  if (!ctx) throw new Error("useAppointments must be used within an AppointmentsProvider");
  return ctx;
}
