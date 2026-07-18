/**
 * ============================================================================
 *  Domain model for the Meridian Health prototype "database".
 *  These types describe the shape of the seeded JSON in `src/data/`.
 *  Time-sensitive records store an `offsetMinutes` (minutes before "now") so
 *  relative timestamps stay fresh on every visit; historical records use
 *  absolute ISO dates.
 * ============================================================================
 */

export type Gender = "Male" | "Female" | "Other";
export type RiskLevel = "Low" | "Moderate" | "High";
export type Sentiment = "positive" | "neutral" | "concerned" | "urgent";

/* -------------------------------------------------------------------------- */
/*  Shared value objects                                                      */
/* -------------------------------------------------------------------------- */

export interface Address {
  street: string;
  city: string;
  state: string;
  zip: string;
}

export interface Insurance {
  provider: string;
  plan: string;
  memberId: string;
  groupNumber: string;
}

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

export interface Vitals {
  heightCm: number;
  weightKg: number;
  bmi: number;
  bloodPressure: string; // e.g. "128/82"
  heartRate: number; // bpm
  temperatureC: number;
  respiratoryRate: number;
  oxygenSaturation: number; // %
}

export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  route: string;
  duration: string;
  instructions: string;
  refills: number;
}

export interface DiagnosisCode {
  code: string; // ICD-10
  description: string;
}

export interface Diagnosis {
  primary: DiagnosisCode;
  secondary: DiagnosisCode[];
}

/* -------------------------------------------------------------------------- */
/*  Doctors                                                                   */
/* -------------------------------------------------------------------------- */

export interface Doctor {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  shortName: string; // "Dr. Moreau"
  credentials: string; // "MD", "DO, FACC"
  specialty: string;
  department: string;
  email: string;
  phone: string;
  npi: string; // National Provider Identifier
  licenseNumber: string;
  yearsExperience: number;
  education: string;
  languages: string[];
  rating: number;
  reviewCount: number;
  panelSize: number; // patients under care
  onCall: boolean;
  status: "active" | "on-leave";
  initials: string;
  avatarColor: string;
  bio: string;
}

/* -------------------------------------------------------------------------- */
/*  Patients                                                                  */
/* -------------------------------------------------------------------------- */

export interface Patient {
  id: string;
  mrn: string;
  firstName: string;
  lastName: string;
  fullName: string;
  initials: string;
  dateOfBirth: string; // ISO date
  age: number;
  gender: Gender;
  bloodType: string;
  phone: string;
  email: string;
  address: Address;
  insurance: Insurance;
  emergencyContact: EmergencyContact;
  primaryPhysicianId: string;
  department: string;
  status: string; // clinical status label
  riskLevel: RiskLevel;
  allergies: string[];
  conditions: string[];
  vitals: Vitals;
  registeredAt: string; // ISO
  lastVisitOffsetMinutes: number;
  consultationCount: number;
  tags: string[];
}

/* -------------------------------------------------------------------------- */
/*  Appointments                                                              */
/* -------------------------------------------------------------------------- */

export type AppointmentStatus =
  | "Scheduled"
  | "Confirmed"
  | "In Progress"
  | "Completed"
  | "Cancelled"
  | "No-show"
  | "Pending";

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  dayOffset: number; // 0 = today, negative = past, positive = future
  startTime: string; // "HH:mm"
  durationMinutes: number;
  type: string;
  status: AppointmentStatus;
  reason: string;
  location: string;
  room: string;
  telehealth: boolean;
}

/* -------------------------------------------------------------------------- */
/*  Consultations (with transcript + AI summary)                              */
/* -------------------------------------------------------------------------- */

export type SpeakerRole = "doctor" | "patient" | "nurse" | "system";

export interface TranscriptTurn {
  speaker: string;
  role: SpeakerRole;
  t: string; // "MM:SS"
  text: string;
}

export interface AISummary {
  overview: string;
  keyPoints: string[];
  assessment: string;
  plan: string;
  riskFlags: string[];
  sentiment: Sentiment;
  followUpRecommended: boolean;
  model: string;
  confidence: number; // 0..1
  generatedOffsetMinutes: number;
}

export interface FollowUp {
  required: boolean;
  interval: string; // "2 weeks", "3 months"
  instructions: string;
}

export type ConsultationStatus =
  | "Finalized"
  | "Signed"
  | "Draft"
  | "Pending Review";

export interface Consultation {
  id: string;
  patientId: string;
  doctorId: string;
  appointmentId: string | null;
  date: string; // ISO absolute (historical)
  durationMinutes: number;
  type: string;
  setting: "In-person" | "Telehealth";
  chiefComplaint: string;
  reasonForVisit: string;
  vitals: Vitals;
  diagnosis: Diagnosis;
  medications: Medication[];
  procedures: string[];
  followUp: FollowUp;
  transcript: TranscriptTurn[];
  aiSummary: AISummary;
  clinicalNotes: string;
  billingCodes: string[]; // CPT
  status: ConsultationStatus;
}


