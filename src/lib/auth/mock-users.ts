/**
 * Mocked credential store for the prototype. There is no backend — these are
 * the demo accounts the login screen validates against. Each account is linked
 * to a record in the seeded database (`src/data/`).
 */

export type Role = "doctor" | "patient";

export interface MockUser {
  id: string; // links to a doctor/patient id in the DB
  role: Role;
  email: string;
  password: string;
  name: string;
  initials: string;
  title: string;
  dashboardPath: string;
}

/** Shared demo password shown on the login screen for convenience. */
export const DEMO_PASSWORD = "meridian";

export const MOCK_USERS: MockUser[] = [
  {
    id: "doc_001",
    role: "doctor",
    email: "a.moreau@meridian.health",
    password: DEMO_PASSWORD,
    name: "Dr. Alicia Moreau",
    initials: "AM",
    title: "Attending Physician · Cardiology",
    dashboardPath: "/dashboard",
  },
  {
    id: "pat_0002",
    role: "patient",
    email: "priya.nair@example.com",
    password: DEMO_PASSWORD,
    name: "Priya Nair",
    initials: "PN",
    title: "Patient · Cardiology",
    dashboardPath: "/portal",
  },
];

/** The DB patient id backing the patient portal demo account. */
export const DEMO_PATIENT_ID = "pat_0002";
/** The DB doctor id backing the doctor dashboard demo account. */
export const DEMO_DOCTOR_ID = "doc_001";

export const demoAccount = (role: Role) =>
  MOCK_USERS.find((u) => u.role === role)!;

export function findUserByEmail(email: string) {
  const normalized = email.trim().toLowerCase();
  return MOCK_USERS.find((u) => u.email.toLowerCase() === normalized);
}

export const dashboardPathForRole = (role: Role) =>
  role === "doctor" ? "/dashboard" : "/portal";
