/**
 * Meridian Health — mock data generator.
 *
 * Deterministically seeds a realistic "fake database" and writes it to
 * `src/data/*.json`. Run once to (re)materialize the data:
 *
 *   node scripts/generate-mock-data.mjs
 *
 * Content is generated from curated clinical pools + a transcript engine so
 * the records read like a genuine product export. No runtime API calls: the
 * app imports these JSON files directly.
 */

import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { mkdirSync, writeFileSync } from "node:fs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, "..", "src", "data");
const NOW = Date.now();
const SEED = 20260717;

/* -------------------------------------------------------------------------- */
/*  Seeded RNG + helpers                                                      */
/* -------------------------------------------------------------------------- */

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = mulberry32(SEED);
const pick = (arr) => arr[Math.floor(rng() * arr.length)];
const int = (min, max) => Math.floor(rng() * (max - min + 1)) + min;
const float = (min, max, dp = 1) =>
  Number((rng() * (max - min) + min).toFixed(dp));
const chance = (p) => rng() < p;
function pickN(arr, n) {
  const copy = [...arr];
  const out = [];
  for (let i = 0; i < n && copy.length; i++) {
    out.push(copy.splice(Math.floor(rng() * copy.length), 1)[0]);
  }
  return out;
}
const pad = (n, len = 3) => String(n).padStart(len, "0");
const iso = (msFromNow) => new Date(NOW + msFromNow).toISOString();
const daysMs = (d) => d * 86_400_000;
const minsMs = (m) => m * 60_000;
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const mmss = (secs) =>
  `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;

/* -------------------------------------------------------------------------- */
/*  Content pools                                                             */
/* -------------------------------------------------------------------------- */

const CITIES = [
  ["Boston", "MA", "021"],
  ["Cambridge", "MA", "021"],
  ["Providence", "RI", "029"],
  ["Hartford", "CT", "061"],
  ["Portland", "ME", "041"],
  ["Worcester", "MA", "016"],
  ["New Haven", "CT", "065"],
  ["Manchester", "NH", "031"],
];
const STREETS = [
  "Beacon St", "Commonwealth Ave", "Maple Grove Rd", "Harborview Ln",
  "Elm Street", "Oakwood Dr", "Riverside Ave", "Chestnut Hill Rd",
  "Willow Bend", "Summit Ave", "Cedar Lane", "Bayberry Rd",
];
const INSURERS = [
  ["Blue Cross Blue Shield", ["PPO Select", "Premier PPO", "HMO Choice"]],
  ["Aetna", ["Open Access", "Managed Choice", "HealthFund PPO"]],
  ["UnitedHealthcare", ["Choice Plus", "Navigate HMO", "Options PPO"]],
  ["Cigna", ["Connect", "Open Access Plus", "LocalPlus"]],
  ["Harvard Pilgrim", ["ElevateHealth", "Best Buy HMO", "PPO Flex"]],
];
const BLOOD_TYPES = ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"];
const RELATIONSHIPS = ["Spouse", "Parent", "Sibling", "Child", "Partner", "Friend"];

const ALLERGENS = [
  ["Penicillin", "Hives and rash", "Moderate"],
  ["Sulfa drugs", "Skin reaction", "Moderate"],
  ["Peanuts", "Anaphylaxis", "Severe"],
  ["Latex", "Contact dermatitis", "Mild"],
  ["Shellfish", "Swelling and itching", "Severe"],
  ["Aspirin", "Wheezing", "Moderate"],
  ["Ibuprofen", "Stomach upset", "Mild"],
  ["Codeine", "Nausea", "Mild"],
];

const CONDITIONS = [
  ["Essential hypertension", "I10"],
  ["Type 2 diabetes mellitus", "E11.9"],
  ["Hyperlipidemia", "E78.5"],
  ["Atrial fibrillation", "I48.91"],
  ["Coronary artery disease", "I25.10"],
  ["Congestive heart failure", "I50.9"],
  ["Asthma", "J45.909"],
  ["COPD", "J44.9"],
  ["GERD", "K21.9"],
  ["Hypothyroidism", "E03.9"],
  ["Migraine", "G43.909"],
  ["Osteoarthritis", "M19.90"],
  ["Generalized anxiety disorder", "F41.1"],
  ["Major depressive disorder", "F32.9"],
  ["Chronic kidney disease, stage 3", "N18.3"],
  ["Iron deficiency anemia", "D64.9"],
  ["Obesity", "E66.9"],
  ["Peripheral neuropathy", "G62.9"],
  ["Vitamin D deficiency", "E55.9"],
  ["Insomnia", "G47.00"],
];

const MEDS = [
  ["Lisinopril", "10 mg", "Once daily", "Oral", "Take in the morning with water."],
  ["Metoprolol succinate", "50 mg", "Once daily", "Oral", "Take with food."],
  ["Atorvastatin", "40 mg", "Once daily at bedtime", "Oral", "Avoid grapefruit juice."],
  ["Metformin", "500 mg", "Twice daily", "Oral", "Take with meals to reduce upset."],
  ["Amlodipine", "5 mg", "Once daily", "Oral", "May cause mild ankle swelling."],
  ["Apixaban", "5 mg", "Twice daily", "Oral", "Do not skip doses; anticoagulant."],
  ["Levothyroxine", "75 mcg", "Once daily", "Oral", "Take on an empty stomach."],
  ["Albuterol", "2 puffs", "Every 6 hours as needed", "Inhaled", "For acute wheezing."],
  ["Omeprazole", "20 mg", "Once daily", "Oral", "Take 30 minutes before breakfast."],
  ["Sertraline", "50 mg", "Once daily", "Oral", "May take several weeks to help."],
  ["Gabapentin", "300 mg", "Three times daily", "Oral", "May cause drowsiness."],
  ["Furosemide", "20 mg", "Once daily", "Oral", "Take in the morning."],
  ["Insulin glargine", "20 units", "Nightly", "Subcutaneous", "Rotate injection sites."],
  ["Aspirin", "81 mg", "Once daily", "Oral", "Low-dose, for cardiac protection."],
  ["Clopidogrel", "75 mg", "Once daily", "Oral", "Do not stop without guidance."],
  ["Losartan", "50 mg", "Once daily", "Oral", "Monitor blood pressure at home."],
  ["Sumatriptan", "50 mg", "As needed for migraine", "Oral", "Max two doses in 24 hours."],
];

const SPECIALTIES = {
  Cardiology: {
    complaints: [
      "Chest pain", "Heart palpitations", "Shortness of breath",
      "Elevated blood pressure", "Leg swelling", "Dizziness on exertion",
    ],
    diagnoses: [
      ["Essential hypertension", "I10"],
      ["Atrial fibrillation", "I48.91"],
      ["Coronary artery disease", "I25.10"],
      ["Stable angina", "I20.9"],
      ["Congestive heart failure", "I50.9"],
      ["Palpitations", "R00.2"],
    ],
    meds: ["Lisinopril", "Metoprolol succinate", "Atorvastatin", "Amlodipine", "Apixaban", "Aspirin", "Furosemide", "Losartan"],
    procedures: ["12-lead ECG", "Echocardiogram", "Ambulatory BP monitoring", "Lipid panel"],
    exam: "heart and lungs",
    symptoms: ["shortness of breath", "palpitations", "chest tightness", "lightheadedness", "ankle swelling"],
  },
  Endocrinology: {
    complaints: [
      "Diabetes management", "Thyroid follow-up", "Persistent fatigue",
      "Unexplained weight change", "Frequent thirst", "Blood sugar review",
    ],
    diagnoses: [
      ["Type 2 diabetes mellitus", "E11.9"],
      ["Hypothyroidism", "E03.9"],
      ["Hyperlipidemia", "E78.5"],
      ["Vitamin D deficiency", "E55.9"],
      ["Obesity", "E66.9"],
    ],
    meds: ["Metformin", "Levothyroxine", "Insulin glargine", "Atorvastatin"],
    procedures: ["HbA1c", "Thyroid panel (TSH, T4)", "Comprehensive metabolic panel", "Fasting glucose"],
    exam: "thyroid and extremities",
    symptoms: ["fatigue", "increased thirst", "weight changes", "cold intolerance", "tingling in the feet"],
  },
  Neurology: {
    complaints: [
      "Recurring headaches", "Dizziness and imbalance", "Numbness and tingling",
      "Seizure follow-up", "Hand tremor", "Memory concerns",
    ],
    diagnoses: [
      ["Migraine", "G43.909"],
      ["Peripheral neuropathy", "G62.9"],
      ["Benign paroxysmal positional vertigo", "H81.10"],
      ["Tension-type headache", "G44.209"],
      ["Essential tremor", "G25.0"],
    ],
    meds: ["Gabapentin", "Sumatriptan", "Sertraline"],
    procedures: ["Neurological exam", "Brain MRI review", "EEG review", "Nerve conduction study"],
    exam: "reflexes and coordination",
    symptoms: ["throbbing headaches", "dizziness", "numbness", "tingling", "sensitivity to light"],
  },
  Oncology: {
    complaints: [
      "Chemotherapy follow-up", "Fatigue and appetite loss", "Lab and scan review",
      "Symptom management", "Surveillance visit", "Post-treatment check",
    ],
    diagnoses: [
      ["Malignant neoplasm, in remission", "Z85.9"],
      ["Chemotherapy-induced anemia", "D64.81"],
      ["Cancer-related fatigue", "R53.0"],
      ["Neutropenia", "D70.9"],
    ],
    meds: ["Furosemide", "Omeprazole", "Sertraline"],
    procedures: ["CBC with differential", "CT surveillance review", "Tumor marker panel"],
    exam: "lymph nodes and abdomen",
    symptoms: ["fatigue", "reduced appetite", "nausea", "night sweats", "low energy"],
  },
  "Internal Medicine": {
    complaints: [
      "Annual physical", "Persistent cough", "Fatigue", "Medication review",
      "Blood pressure follow-up", "General wellness visit",
    ],
    diagnoses: [
      ["Essential hypertension", "I10"],
      ["Hyperlipidemia", "E78.5"],
      ["GERD", "K21.9"],
      ["Insomnia", "G47.00"],
      ["Iron deficiency anemia", "D64.9"],
      ["Generalized anxiety disorder", "F41.1"],
    ],
    meds: ["Lisinopril", "Atorvastatin", "Omeprazole", "Sertraline", "Aspirin", "Losartan"],
    procedures: ["Comprehensive metabolic panel", "Complete blood count", "Lipid panel", "Chest X-ray review"],
    exam: "abdomen and lungs",
    symptoms: ["fatigue", "cough", "heartburn", "trouble sleeping", "headaches"],
  },
};

const CONSULT_TYPES = [
  "New Patient Consultation", "Follow-up Visit", "Telehealth Consultation",
  "Urgent Visit", "Annual Physical", "Medication Review", "Procedure Review",
];
const APPT_TYPES = [
  "Consultation", "Follow-up", "Echocardiogram", "Lab review", "Telehealth",
  "Annual Physical", "Procedure", "New Patient",
];
const CPT = ["99213", "99214", "99215", "99203", "99204", "93000", "93306", "80053", "85025"];

const CLINICAL_STATUSES = ["Stable", "Active", "Admitted", "Observation", "In Progress", "Discharged", "Critical"];
const AVATAR_COLORS = ["#0d9488", "#2563eb", "#7c3aed", "#db2777", "#ea580c", "#0891b2", "#4f46e5", "#059669"];

/* transcript phrase pools */
const T = {
  greet: [
    "Good morning, {first}. Thanks for coming in today — what's been going on?",
    "Hi {first}, good to see you again. How have you been feeling since your last visit?",
    "Hello {first}. Let's talk through what brought you in today.",
    "{first}, welcome back. Tell me a little about what's been bothering you.",
  ],
  reason: [
    "I've been dealing with {complaint} for about {timeframe} now.",
    "It's this {complaint} — it started {timeframe} ago and hasn't really let up.",
    "Honestly, the {complaint} has been getting worse over {timeframe}.",
    "I came in because of {complaint}. It's been going on for {timeframe}.",
  ],
  probe: [
    "Can you describe it a bit more? Is it constant, or does it come and go?",
    "On a scale of one to ten, how would you rate it at its worst?",
    "Does anything seem to make it better or worse?",
    "Have you noticed anything else alongside it — like {sympA} or {sympB}?",
    "Any changes to your appetite, sleep, or energy lately?",
  ],
  detail: [
    "It comes and goes, mostly {when}.",
    "I'd say about a {n} out of ten, and it's worse when I {trigger}.",
    "Resting helps a little, but {trigger} definitely makes it worse.",
    "Now that you mention it, I've had some {sympA} too.",
    "It's been affecting my sleep, honestly.",
  ],
  histProbe: [
    "Remind me — are you still taking the {med}?",
    "How have you been managing the {condition}?",
    "Any new medications or supplements since we last spoke?",
    "Have there been any changes at home or at work that could be contributing?",
  ],
  histReply: [
    "Yes, I've been taking it every day as prescribed.",
    "The {condition} has been mostly stable, I think.",
    "I did start taking an over-the-counter {otc} now and then.",
    "No big changes, though work has been a bit more stressful.",
  ],
  exam: [
    "Your blood pressure today is {bp}, heart rate {hr}, and oxygen saturation {spo2} percent.",
    "Let me listen to your {exam} — take a slow, deep breath in for me.",
    "I'm going to examine your {exam}. Let me know if anything feels tender.",
    "Vitals look like this: BP {bp}, pulse {hr}, temp {temp} Celsius.",
  ],
  assess: [
    "Based on what you're describing and your exam, this looks consistent with {dx}.",
    "Your findings today point toward {dx}. Let me explain what that means for you.",
    "I think we're dealing with {dx}. The good news is it's very manageable.",
    "Putting it together, this is most likely {dx}.",
  ],
  planMed: [
    "I'd like to start you on {med}, {dose}, {freq}. {instr}",
    "Let's adjust your regimen — {med} at {dose}, {freq}.",
    "We'll add {med} to what you're already on. Take it {freq}. {instr}",
  ],
  planTest: [
    "I'm also ordering a {proc} so we have a clearer picture.",
    "Let's get a {proc} done before your next visit.",
    "I'll order a {proc} today — the lab is just down the hall.",
  ],
  followUp: [
    "I'd like to see you again in {interval} to check how you're responding.",
    "Let's schedule a follow-up in {interval}, and we'll repeat labs then.",
    "Book a follow-up for {interval}. Call sooner if {redFlag}.",
  ],
  question: [
    "Are there any side effects I should watch for?",
    "Is there anything I should avoid in the meantime?",
    "Should I be worried about this?",
    "How soon should I expect to feel better?",
  ],
  reassure: [
    "Good question. Watch for {side}, and call us if that happens.",
    "Take it easy, stay hydrated, and you should notice improvement soon.",
    "It's very treatable — we'll stay on top of it together.",
    "You're doing the right thing by coming in. This is very manageable.",
  ],
  close: [
    "Thanks, doctor. That's really helpful.",
    "Okay, that makes sense. I appreciate it.",
    "Great — I'll get that prescription filled today.",
    "Thank you, I feel a lot better about it now.",
  ],
};
const TIMEFRAMES = ["a few days", "a couple of weeks", "about a month", "several weeks", "the past week"];
const WHENS = ["in the mornings", "at night", "after meals", "during exertion", "when I'm stressed"];
const TRIGGERS = ["climb stairs", "exercise", "lie down", "skip a meal", "am on my feet too long"];
const OTCS = ["ibuprofen", "antacids", "melatonin", "acetaminophen"];
const RED_FLAGS = ["the symptoms suddenly worsen", "you feel faint", "the pain becomes severe", "you develop a fever"];
const SIDE_EFFECTS = ["mild dizziness", "stomach upset", "unusual fatigue", "a dry cough"];
const FOLLOWUP_INTERVALS = ["1 week", "2 weeks", "1 month", "6 weeks", "3 months", "6 months"];

/* -------------------------------------------------------------------------- */
/*  Doctors                                                                   */
/* -------------------------------------------------------------------------- */

const DOCTOR_SEED = [
  ["Alicia", "Moreau", "Cardiology", "MD, FACC", "Harvard Medical School", ["English", "French"]],
  ["Daniel", "Chen", "Endocrinology", "MD", "Johns Hopkins School of Medicine", ["English", "Mandarin"]],
  ["Samir", "Haddad", "Neurology", "MD, PhD", "Yale School of Medicine", ["English", "Arabic", "French"]],
  ["Grace", "Okonkwo", "Oncology", "MD", "Weill Cornell Medicine", ["English"]],
  ["Marcus", "Ellison", "Internal Medicine", "DO", "Boston University School of Medicine", ["English", "Spanish"]],
];

const doctors = DOCTOR_SEED.map(([first, last, specialty, credentials, education, languages], i) => {
  const id = `doc_${pad(i + 1)}`;
  const fullName = `Dr. ${first} ${last}`;
  return {
    id,
    firstName: first,
    lastName: last,
    fullName,
    shortName: `Dr. ${last}`,
    credentials,
    specialty,
    department: specialty,
    email: `${first[0].toLowerCase()}.${last.toLowerCase()}@meridian.health`,
    phone: `(617) 555-0${pad(100 + i, 3)}`,
    npi: String(1000000000 + int(100000000, 899999999)),
    licenseNumber: `MA-${int(100000, 999999)}`,
    yearsExperience: int(8, 27),
    education,
    languages,
    rating: float(4.6, 5.0, 1),
    reviewCount: int(84, 512),
    panelSize: int(280, 640),
    onCall: i === 0 ? true : chance(0.3),
    status: "active",
    initials: `${first[0]}${last[0]}`,
    avatarColor: AVATAR_COLORS[i % AVATAR_COLORS.length],
    bio: `${fullName} is a board-certified ${specialty.toLowerCase()} specialist at Meridian General with ${"over"} a decade of experience in patient-centered care.`,
  };
});
const doctorsBySpecialty = Object.fromEntries(doctors.map((d) => [d.specialty, d]));

/* -------------------------------------------------------------------------- */
/*  Patients                                                                  */
/* -------------------------------------------------------------------------- */

const PATIENT_SEED = [
  ["James", "Okafor", "Male"], ["Priya", "Nair", "Female"], ["Sofia", "Alvarez", "Female"],
  ["Marco", "Reyes", "Male"], ["Hannah", "Weiss", "Female"], ["David", "Park", "Male"],
  ["Elena", "Duarte", "Female"], ["Thomas", "Wright", "Male"], ["Amara", "Diallo", "Female"],
  ["Kenji", "Tanaka", "Male"], ["Fatima", "Al-Sayed", "Female"], ["Liam", "O'Brien", "Male"],
  ["Yuki", "Sato", "Female"], ["Omar", "Haddad", "Male"], ["Grace", "Mensah", "Female"],
  ["Noah", "Feldman", "Male"], ["Isabella", "Rossi", "Female"], ["Mateo", "Guzman", "Male"],
  ["Aisha", "Rahman", "Female"], ["Ethan", "Cole", "Male"], ["Lucia", "Fernandez", "Female"],
  ["Daniel", "Kim", "Male"], ["Zara", "Khan", "Female"], ["Benjamin", "Foster", "Male"],
];

function makeVitals() {
  const heightCm = int(155, 192);
  const weightKg = int(52, 108);
  const bmi = Number((weightKg / (heightCm / 100) ** 2).toFixed(1));
  return {
    heightCm,
    weightKg,
    bmi,
    bloodPressure: `${int(108, 152)}/${int(66, 96)}`,
    heartRate: int(58, 96),
    temperatureC: float(36.3, 37.4, 1),
    respiratoryRate: int(12, 20),
    oxygenSaturation: int(94, 100),
  };
}

const patients = PATIENT_SEED.map(([first, last, gender], i) => {
  const id = `pat_${pad(i + 1, 4)}`;
  const [city, state, zipPrefix] = pick(CITIES);
  const [insurer, plans] = pick(INSURERS);
  const age = int(24, 84);
  const dob = new Date(NOW - daysMs(age * 365 + int(0, 364)));
  const doctor = pick(doctors);
  const conditionCount = int(0, 3);
  const conditions = pickN(CONDITIONS, conditionCount).map(([name]) => name);
  const allergyCount = chance(0.55) ? int(1, 2) : 0;
  const status = i === 0 ? "Critical" : pick(CLINICAL_STATUSES);
  const risk =
    status === "Critical" ? "High" : conditions.length >= 2 ? "Moderate" : pick(["Low", "Low", "Moderate"]);

  return {
    id,
    mrn: `MRN-${int(100000, 999999)}`,
    firstName: first,
    lastName: last,
    fullName: `${first} ${last}`,
    initials: `${first[0]}${last[0]}`,
    dateOfBirth: dob.toISOString().slice(0, 10),
    age,
    gender,
    bloodType: pick(BLOOD_TYPES),
    phone: `(${int(200, 989)}) 555-${pad(int(1000, 9999), 4)}`,
    email: `${first.toLowerCase()}.${last.toLowerCase().replace(/['-]/g, "")}@example.com`,
    address: {
      street: `${int(12, 4200)} ${pick(STREETS)}`,
      city,
      state,
      zip: `${zipPrefix}${pad(int(10, 99), 2)}`,
    },
    insurance: {
      provider: insurer,
      plan: pick(plans),
      memberId: `${["W", "X", "H", "M"][int(0, 3)]}${int(100000000, 999999999)}`,
      groupNumber: `GRP-${int(10000, 99999)}`,
    },
    emergencyContact: {
      name: `${pick(PATIENT_SEED)[0]} ${last}`,
      relationship: pick(RELATIONSHIPS),
      phone: `(${int(200, 989)}) 555-${pad(int(1000, 9999), 4)}`,
    },
    primaryPhysicianId: doctor.id,
    department: doctor.department,
    status,
    riskLevel: risk,
    allergies: pickN(ALLERGENS, allergyCount).map(([a]) => a),
    conditions,
    vitals: makeVitals(),
    registeredAt: iso(-daysMs(int(120, 1500))),
    lastVisitOffsetMinutes: 0, // filled after consultations
    consultationCount: 0, // filled after consultations
    tags: pickN(["VIP", "New", "Chronic care", "Telehealth", "Follow-up due", "Research"], int(0, 2)),
  };
});
const patientsById = Object.fromEntries(patients.map((p) => [p.id, p]));

/* -------------------------------------------------------------------------- */
/*  Transcript + AI summary engines                                          */
/* -------------------------------------------------------------------------- */

function fill(template, ctx) {
  return template.replace(/\{(\w+)\}/g, (_, k) => (ctx[k] != null ? ctx[k] : `{${k}}`));
}

function buildTranscript(ctx) {
  const turns = [];
  let t = int(2, 8);
  const push = (role, speaker, poolKey) => {
    let text;
    let tries = 0;
    do {
      text = fill(pick(T[poolKey]), ctx);
      tries++;
    } while (turns.length && turns[turns.length - 1].text === text && tries < 6);
    turns.push({ speaker, role, t: mmss(t), text });
    t += int(18, 78);
  };
  push("doctor", ctx.doctorShort, "greet");
  push("patient", ctx.patientFirst, "reason");
  push("doctor", ctx.doctorShort, "probe");
  push("patient", ctx.patientFirst, "detail");
  if (chance(0.7)) {
    push("doctor", ctx.doctorShort, "probe");
    push("patient", ctx.patientFirst, "detail");
  }
  push("doctor", ctx.doctorShort, "histProbe");
  push("patient", ctx.patientFirst, "histReply");
  turns.push({ speaker: ctx.nurse, role: "nurse", t: mmss(t), text: fill(pick(T.exam), ctx) });
  t += int(22, 60);
  push("doctor", ctx.doctorShort, "assess");
  push("doctor", ctx.doctorShort, "planMed");
  if (ctx.proc) push("doctor", ctx.doctorShort, "planTest");
  push("doctor", ctx.doctorShort, "followUp");
  push("patient", ctx.patientFirst, "question");
  push("doctor", ctx.doctorShort, "reassure");
  push("patient", ctx.patientFirst, "close");
  return turns;
}

function buildAISummary(ctx, offsetMinutes) {
  const medNames = ctx.meds.map((m) => `${m.name} ${m.dosage}`);
  const sentiment =
    ctx.risk === "High" ? "concerned" : ctx.status === "Critical" ? "urgent" : chance(0.6) ? "neutral" : "positive";
  const riskFlags = [];
  if (ctx.risk === "High") riskFlags.push("Elevated clinical risk — prioritize follow-up");
  if (ctx.status === "Critical") riskFlags.push("Critical status flagged for care team review");
  if (ctx.vitals.oxygenSaturation < 95) riskFlags.push(`Low oxygen saturation (${ctx.vitals.oxygenSaturation}%)`);
  if (Number(ctx.vitals.bloodPressure.split("/")[0]) >= 140)
    riskFlags.push(`Elevated systolic blood pressure (${ctx.vitals.bloodPressure})`);

  return {
    overview: `${ctx.age}-year-old ${ctx.gender.toLowerCase()} seen for ${ctx.complaint.toLowerCase()} via a ${ctx.setting.toLowerCase()} visit. ${ctx.patientFirst} reports symptoms persisting for ${ctx.timeframe}.`,
    keyPoints: [
      `Chief complaint: ${ctx.complaint.toLowerCase()} for ${ctx.timeframe}.`,
      `Vitals: BP ${ctx.vitals.bloodPressure}, HR ${ctx.vitals.heartRate}, SpO₂ ${ctx.vitals.oxygenSaturation}%.`,
      `Assessment: ${ctx.dxDesc} (${ctx.dxCode}).`,
      medNames.length ? `Plan: initiated ${medNames.join(", ")}.` : "Plan: conservative management.",
      ctx.followUp.required ? `Follow-up in ${ctx.followUp.interval}.` : "No follow-up required at this time.",
    ],
    assessment: `Clinical picture is consistent with ${ctx.dxDesc.toLowerCase()} (${ctx.dxCode}). Symptoms and today's findings support this working diagnosis.`,
    plan: `${medNames.length ? `Started ${medNames.join(", ")}. ` : ""}${ctx.proc ? `Ordered ${ctx.proc}. ` : ""}${ctx.followUp.required ? `Recommended follow-up in ${ctx.followUp.interval}. ` : ""}Patient counseled on warning signs and medication adherence.`,
    riskFlags,
    sentiment,
    followUpRecommended: ctx.followUp.required,
    model: "meridian-scribe-v2",
    confidence: float(0.86, 0.98, 2),
    generatedOffsetMinutes: offsetMinutes,
  };
}

/* -------------------------------------------------------------------------- */
/*  Consultations (50)                                                        */
/* -------------------------------------------------------------------------- */

const CONSULT_COUNT = 50;
const consultations = [];
const consultOffsetsByPatient = {};

// Distribute consultations across patients: each gets 1, then spread remainder.
const patientOrder = [];
patients.forEach((p) => patientOrder.push(p.id));
let remaining = CONSULT_COUNT - patients.length; // guarantee >= 1 each
const extraCounts = {};
while (remaining > 0) {
  const pid = pick(patientOrder);
  extraCounts[pid] = (extraCounts[pid] || 0) + 1;
  remaining--;
}

let consultIdx = 0;
for (const p of patients) {
  const count = 1 + (extraCounts[p.id] || 0);
  for (let c = 0; c < count; c++) {
    consultIdx++;
    const id = `con_${pad(consultIdx, 3)}`;
    // Prefer the patient's primary physician; occasionally another specialist.
    const doctor = chance(0.8) ? patientsById[p.id] && doctors.find((d) => d.id === p.primaryPhysicianId) : pick(doctors);
    const doc = doctor || doctors[0];
    const spec = SPECIALTIES[doc.specialty];
    const complaint = pick(spec.complaints);
    const [dxDesc, dxCode] = pick(spec.diagnoses);
    const medPool = spec.meds.map((name) => MEDS.find((m) => m[0] === name)).filter(Boolean);
    const chosenMeds = pickN(medPool, int(1, 2)).map(([name, dosage, frequency, route, instructions]) => ({
      name,
      dosage,
      frequency,
      route,
      duration: pick(["30 days", "60 days", "90 days", "Ongoing"]),
      instructions,
      refills: int(0, 3),
    }));
    const proc = chance(0.7) ? pick(spec.procedures) : null;
    const setting = complaint.toLowerCase().includes("telehealth") || chance(0.25) ? "Telehealth" : "In-person";
    const vitals = makeVitals();
    const followUpRequired = chance(0.75);
    const followUp = {
      required: followUpRequired,
      interval: followUpRequired ? pick(FOLLOWUP_INTERVALS) : "As needed",
      instructions: followUpRequired
        ? `Return in ${"the scheduled interval"} for reassessment. Call sooner if ${pick(RED_FLAGS)}.`
        : "No routine follow-up required; return if symptoms recur.",
    };

    // Historical date, weighted toward recent.
    const roll = rng();
    const ageMinutes =
      roll < 0.3 ? int(30, 3 * 1440) : roll < 0.7 ? int(3 * 1440, 60 * 1440) : int(60 * 1440, 180 * 1440);
    const date = iso(-minsMs(ageMinutes));

    const ctx = {
      patientFirst: p.firstName,
      first: p.firstName,
      doctorShort: doc.shortName,
      nurse: "Nurse Adeyemi",
      complaint: complaint.toLowerCase(),
      dx: dxDesc,
      dxDesc,
      dxCode,
      meds: chosenMeds,
      proc,
      setting,
      vitals,
      followUp,
      timeframe: pick(TIMEFRAMES),
      when: pick(WHENS),
      trigger: pick(TRIGGERS),
      otc: pick(OTCS),
      med: chosenMeds[0].name,
      dose: chosenMeds[0].dosage,
      freq: chosenMeds[0].frequency.toLowerCase(),
      instr: chosenMeds[0].instructions,
      condition: (p.conditions[0] || dxDesc).toLowerCase(),
      exam: spec.exam,
      bp: vitals.bloodPressure,
      hr: vitals.heartRate,
      spo2: vitals.oxygenSaturation,
      temp: vitals.temperatureC,
      n: int(4, 8),
      sympA: pick(spec.symptoms),
      sympB: pick(spec.symptoms),
      redFlag: pick(RED_FLAGS),
      side: pick(SIDE_EFFECTS),
      interval: followUp.interval,
      age: p.age,
      gender: p.gender,
      risk: p.riskLevel,
      status: p.status,
    };

    const durationMinutes = int(12, 48);
    consultations.push({
      id,
      patientId: p.id,
      doctorId: doc.id,
      appointmentId: null,
      date,
      durationMinutes,
      type: pick(CONSULT_TYPES),
      setting,
      chiefComplaint: complaint,
      reasonForVisit: `${complaint} — ${pick(["new onset", "worsening symptoms", "routine monitoring", "medication review", "follow-up"])}.`,
      vitals,
      diagnosis: {
        primary: { code: dxCode, description: dxDesc },
        secondary: pickN(CONDITIONS, int(0, 2)).map(([description, code]) => ({ code, description })),
      },
      medications: chosenMeds,
      procedures: proc ? [proc] : [],
      followUp,
      transcript: buildTranscript(ctx),
      aiSummary: buildAISummary(ctx, Math.min(ageMinutes, 240)),
      clinicalNotes: `S: ${p.firstName} presents with ${complaint.toLowerCase()} for ${ctx.timeframe}. O: BP ${vitals.bloodPressure}, HR ${vitals.heartRate}, SpO₂ ${vitals.oxygenSaturation}%. A: ${dxDesc} (${dxCode}). P: ${chosenMeds.map((m) => m.name).join(", ") || "conservative management"}${proc ? `; ${proc} ordered` : ""}.`,
      billingCodes: pickN(CPT, int(1, 2)),
      status: pick(["Finalized", "Finalized", "Signed", "Pending Review", "Draft"]),
    });

    (consultOffsetsByPatient[p.id] ||= []).push(ageMinutes);
  }
}

// Backfill patient consultation counts + last-visit offset (most recent consult).
for (const p of patients) {
  const offsets = consultOffsetsByPatient[p.id] || [];
  p.consultationCount = offsets.length;
  p.lastVisitOffsetMinutes = offsets.length ? Math.min(...offsets) : int(1440, 20160);
}

/* -------------------------------------------------------------------------- */
/*  Medical history (per patient)                                            */
/* -------------------------------------------------------------------------- */

const SURGERIES = [
  "Appendectomy", "Cholecystectomy", "Coronary stent placement", "Knee arthroscopy",
  "Cataract extraction", "Hernia repair", "Tonsillectomy", "Cesarean section",
];
const HOSPITALS = ["Meridian General", "St. Anne's Medical Center", "Riverside Hospital", "Bayside Regional"];
const IMMUNIZATIONS = ["Influenza", "COVID-19 booster", "Tdap", "Pneumococcal (PCV20)", "Shingles (Shingrix)", "Hepatitis B"];
const OCCUPATIONS = ["Teacher", "Software engineer", "Retired", "Nurse", "Accountant", "Chef", "Electrician", "Retail manager", "Attorney", "Student"];
const LABS = [
  ["Hemoglobin A1c", () => `${float(5.2, 9.4, 1)}`, "%", "4.0–5.6"],
  ["LDL cholesterol", () => `${int(70, 190)}`, "mg/dL", "< 100"],
  ["Total cholesterol", () => `${int(150, 260)}`, "mg/dL", "< 200"],
  ["TSH", () => `${float(0.4, 6.5, 2)}`, "mIU/L", "0.4–4.0"],
  ["Creatinine", () => `${float(0.6, 1.8, 2)}`, "mg/dL", "0.6–1.3"],
  ["Hemoglobin", () => `${float(10.5, 16.5, 1)}`, "g/dL", "12–17"],
  ["Fasting glucose", () => `${int(78, 180)}`, "mg/dL", "70–99"],
  ["Vitamin D", () => `${int(12, 55)}`, "ng/mL", "30–80"],
];
function labFlag(name, value) {
  const v = parseFloat(value);
  if (name === "Hemoglobin A1c") return v >= 8 ? "Critical" : v >= 6.5 ? "High" : "Normal";
  if (name === "LDL cholesterol") return v >= 160 ? "High" : v >= 130 ? "High" : "Normal";
  if (name === "Total cholesterol") return v >= 240 ? "High" : "Normal";
  if (name === "TSH") return v > 4 ? "High" : v < 0.4 ? "Low" : "Normal";
  if (name === "Creatinine") return v > 1.3 ? "High" : "Normal";
  if (name === "Hemoglobin") return v < 12 ? "Low" : "Normal";
  if (name === "Fasting glucose") return v >= 126 ? "High" : v >= 100 ? "High" : "Normal";
  if (name === "Vitamin D") return v < 30 ? "Low" : "Normal";
  return "Normal";
}

const medicalHistory = patients.map((p) => {
  const doc = doctors.find((d) => d.id === p.primaryPhysicianId);
  const historyConditions = p.conditions.map((name) => {
    const code = (CONDITIONS.find((c) => c[0] === name) || [name, "R69"])[1];
    return {
      condition: name,
      icd10: code,
      onsetDate: iso(-daysMs(int(180, 3600))).slice(0, 10),
      status: pick(["Active", "Chronic", "Chronic"]),
      managedBy: doc.shortName,
    };
  });
  const labs = pickN(LABS, int(3, 5)).map(([name, gen, unit, ref]) => {
    const value = gen();
    return {
      name,
      value,
      unit,
      referenceRange: ref,
      flag: labFlag(name, value),
      date: iso(-daysMs(int(5, 200))).slice(0, 10),
    };
  });
  return {
    patientId: p.id,
    conditions: historyConditions,
    surgeries: pickN(SURGERIES, int(0, 2)).map((procedure) => ({
      procedure,
      date: iso(-daysMs(int(400, 5000))).slice(0, 10),
      hospital: pick(HOSPITALS),
      surgeon: pick(doctors).fullName,
    })),
    immunizations: pickN(IMMUNIZATIONS, int(2, 4)).map((vaccine) => ({
      vaccine,
      date: iso(-daysMs(int(30, 900))).slice(0, 10),
    })),
    familyHistory: pickN(CONDITIONS, int(1, 3)).map(([condition]) => ({
      relation: pick(["Father", "Mother", "Sibling", "Grandparent"]),
      condition,
    })),
    socialHistory: {
      smoking: pick(["Never smoker", "Former smoker", "Current smoker (½ pack/day)", "Never smoker"]),
      alcohol: pick(["None", "Occasional / social", "1–2 drinks per week", "Rare"]),
      exercise: pick(["Sedentary", "Light (walks daily)", "Moderate (3×/week)", "Active"]),
      occupation: pick(OCCUPATIONS),
      maritalStatus: pick(["Single", "Married", "Divorced", "Widowed", "Partnered"]),
    },
    pastMedications: pickN(MEDS, int(1, 3)).map(([name, dosage, frequency, route, instructions]) => ({
      name,
      dosage,
      frequency,
      route,
      duration: "Discontinued",
      instructions,
      refills: 0,
    })),
    labResults: labs,
    allergies: p.allergies.map((allergen) => {
      const rec = ALLERGENS.find((a) => a[0] === allergen) || [allergen, "Unknown reaction", "Mild"];
      return { allergen: rec[0], reaction: rec[1], severity: rec[2] };
    }),
  };
});

/* -------------------------------------------------------------------------- */
/*  Appointments                                                              */
/* -------------------------------------------------------------------------- */

const START_TIMES = ["08:00", "08:30", "09:00", "09:30", "10:15", "11:00", "11:45", "13:30", "14:00", "14:45", "15:30", "16:15"];
const LOCATIONS = ["Cardiology Suite", "Main Clinic", "Telehealth", "Endocrine Clinic", "Neurology Wing", "Oncology Center"];

const appointments = [];
let apptIdx = 0;
// Today's schedule (dayOffset 0)
const todayTimes = pickN(START_TIMES, 6).sort();
for (const time of todayTimes) {
  apptIdx++;
  const p = pick(patients);
  const doc = doctors.find((d) => d.id === p.primaryPhysicianId);
  appointments.push({
    id: `apt_${pad(apptIdx)}`,
    patientId: p.id,
    doctorId: doc.id,
    dayOffset: 0,
    startTime: time,
    durationMinutes: pick([15, 20, 30, 45]),
    type: pick(APPT_TYPES),
    status: pick(["Scheduled", "Confirmed", "In Progress", "Pending", "Confirmed"]),
    reason: pick(SPECIALTIES[doc.specialty].complaints),
    location: doc.specialty === "Cardiology" ? "Cardiology Suite" : pick(LOCATIONS),
    room: `${pick(["A", "B", "C"])}-${int(101, 320)}`,
    telehealth: chance(0.25),
  });
}
// Upcoming + past appointments
for (let d = 0; d < 34; d++) {
  apptIdx++;
  const p = pick(patients);
  const doc = doctors.find((d2) => d2.id === p.primaryPhysicianId);
  const dayOffset = int(-21, 21) || 1;
  const past = dayOffset < 0;
  appointments.push({
    id: `apt_${pad(apptIdx)}`,
    patientId: p.id,
    doctorId: doc.id,
    dayOffset,
    startTime: pick(START_TIMES),
    durationMinutes: pick([15, 20, 30, 45]),
    type: pick(APPT_TYPES),
    status: past ? pick(["Completed", "Completed", "No-show", "Cancelled"]) : pick(["Scheduled", "Confirmed", "Pending"]),
    reason: pick(SPECIALTIES[doc.specialty].complaints),
    location: pick(LOCATIONS),
    room: `${pick(["A", "B", "C"])}-${int(101, 320)}`,
    telehealth: chance(0.25),
  });
}

/* -------------------------------------------------------------------------- */
/*  Notifications                                                             */
/* -------------------------------------------------------------------------- */

const criticalPatient = patients[0];
const notifications = [
  {
    category: "critical",
    title: "Critical lab result",
    message: `Elevated troponin flagged for ${criticalPatient.fullName} (${criticalPatient.mrn}).`,
    offsetMinutes: int(2, 9),
    priority: "high",
    patientId: criticalPatient.id,
  },
  {
    category: "patient",
    title: "New patient admitted",
    message: `${patients[1].fullName} was admitted to the ${patients[1].department} unit.`,
    offsetMinutes: int(25, 55),
    priority: "medium",
    patientId: patients[1].id,
  },
  {
    category: "lab",
    title: "Lab panel ready",
    message: `Comprehensive metabolic panel available for ${patients[2].fullName}.`,
    offsetMinutes: int(90, 180),
    priority: "medium",
    patientId: patients[2].id,
  },
  {
    category: "appointment",
    title: "Appointment rescheduled",
    message: `${patients[3].fullName} moved a follow-up to Friday at 2:30 PM.`,
    offsetMinutes: int(200, 380),
    priority: "low",
    patientId: patients[3].id,
  },
  {
    category: "message",
    title: "New message from Nurse Adeyemi",
    message: "\u201cVitals for bed 7 look stable overnight.\u201d",
    offsetMinutes: int(400, 620),
    priority: "low",
    patientId: null,
  },
  {
    category: "system",
    title: "AI scribe summary ready",
    message: `Consultation summary generated for ${patients[4].fullName}.`,
    offsetMinutes: int(650, 900),
    priority: "low",
    patientId: patients[4].id,
  },
  {
    category: "lab",
    title: "Abnormal result flagged",
    message: `HbA1c above target for ${patients[5].fullName} — review recommended.`,
    offsetMinutes: int(950, 1300),
    priority: "high",
    patientId: patients[5].id,
  },
  {
    category: "appointment",
    title: "Upcoming telehealth visit",
    message: `Telehealth consultation with ${patients[6].fullName} starts in 30 minutes.`,
    offsetMinutes: int(1400, 1900),
    priority: "medium",
    patientId: patients[6].id,
  },
].map((n, i) => ({
  id: `ntf_${pad(i + 1)}`,
  category: n.category,
  title: n.title,
  message: n.message,
  offsetMinutes: n.offsetMinutes,
  read: i >= 3,
  priority: n.priority,
  actorId: chance(0.5) ? pick(doctors).id : null,
  patientId: n.patientId,
  link: n.patientId ? `/patients/${n.patientId}` : "/",
}));

/* -------------------------------------------------------------------------- */
/*  Messages                                                                  */
/* -------------------------------------------------------------------------- */

const me = doctors[0];
const conversationSeeds = [
  { with: patients[1], subject: "Echocardiogram results", labels: ["Clinical"] },
  { with: patients[3], subject: "Medication adjustment", labels: ["Prescriptions"] },
  { with: doctors[1], subject: "Referral: endocrine workup", labels: ["Referral"] },
  { with: patients[7], subject: "Follow-up scheduling", labels: ["Scheduling"] },
  { with: doctors[4], subject: "Shared patient — care plan", labels: ["Care team"] },
  { with: patients[2], subject: "Lab questions", labels: ["Clinical"] },
];

const conversations = [];
const messages = [];
let msgIdx = 0;
conversationSeeds.forEach((seed, i) => {
  const convId = `cnv_${pad(i + 1)}`;
  const other = seed.with;
  const otherIsDoctor = other.id.startsWith("doc_");
  const otherName = otherIsDoctor ? other.shortName : other.fullName;
  const otherType = otherIsDoctor ? "doctor" : "patient";
  const threadLen = int(2, 5);
  let offset = int(30, 4000);
  const openers = [
    `Hi Dr. ${me.lastName}, I had a quick question about my recent visit.`,
    `Following up on ${seed.subject.toLowerCase()} — do you have a moment?`,
    `Thanks for seeing me. When should I expect the results?`,
    `Wanted to check in regarding ${seed.subject.toLowerCase()}.`,
  ];
  const replies = [
    "Thanks for reaching out — I've reviewed your chart.",
    "Everything looks stable. Let's keep the current plan.",
    "I'd recommend we adjust the dosage slightly. I'll send it over.",
    "Let's schedule a follow-up to go over this in detail.",
    "Good question. I'll have the nurse call you with details today.",
  ];
  for (let m = 0; m < threadLen; m++) {
    msgIdx++;
    const fromMe = m % 2 === 1;
    messages.push({
      id: `msg_${pad(msgIdx)}`,
      conversationId: convId,
      senderId: fromMe ? me.id : other.id,
      senderName: fromMe ? me.shortName : otherName,
      senderType: fromMe ? "doctor" : otherType,
      text: fromMe ? pick(replies) : m === 0 ? pick(openers) : pick(openers),
      offsetMinutes: offset,
      read: offset > 300,
      attachments: chance(0.15) ? [{ name: "lab-report.pdf", type: "pdf" }] : [],
    });
    offset = Math.max(5, offset - int(20, 900));
  }
  const last = messages.filter((mm) => mm.conversationId === convId).sort((a, b) => a.offsetMinutes - b.offsetMinutes)[0];
  conversations.push({
    id: convId,
    subject: seed.subject,
    participantIds: [me.id, other.id],
    unreadCount: last.senderId !== me.id && !last.read ? int(1, 2) : 0,
    lastMessageOffsetMinutes: last.offsetMinutes,
    preview: last.text,
    pinned: i === 0,
    labels: seed.labels,
  });
});

/* -------------------------------------------------------------------------- */
/*  Activity log                                                              */
/* -------------------------------------------------------------------------- */

const ACTIVITY_TEMPLATES = [
  ["ordered an ECG for", "consultation", "critical"],
  ["recorded vitals for", "patient", "info"],
  ["uploaded lab results for", "lab", "success"],
  ["updated the care plan for", "record", "pending"],
  ["confirmed a follow-up for", "appointment", "neutral"],
  ["prescribed medication for", "prescription", "info"],
  ["signed the consultation note for", "consultation", "success"],
  ["flagged a critical result for", "lab", "critical"],
  ["scheduled a telehealth visit with", "appointment", "neutral"],
  ["completed an annual physical for", "consultation", "success"],
  ["admitted", "patient", "warning"],
  ["discharged", "patient", "neutral"],
];
const ACTORS = [...doctors.map((d) => d.shortName), "Nurse Adeyemi", "Lab Services", "Scheduling", "Care Coordinator"];

const activityLogs = Array.from({ length: 32 }).map((_, i) => {
  const [action, entityType, severity] = pick(ACTIVITY_TEMPLATES);
  const p = pick(patients);
  const actor = pick(ACTORS);
  const actorDoc = doctors.find((d) => d.shortName === actor);
  return {
    id: `act_${pad(i + 1)}`,
    offsetMinutes: Math.round((i + 1) * int(11, 34) + int(0, 20)),
    actorId: actorDoc ? actorDoc.id : `staff_${pad(i)}`,
    actorName: actor,
    action,
    target: p.fullName,
    entityType,
    entityId: p.id,
    description: `${actor} ${action} ${p.fullName}.`,
    severity,
  };
}).sort((a, b) => a.offsetMinutes - b.offsetMinutes);

/* -------------------------------------------------------------------------- */
/*  Write files                                                               */
/* -------------------------------------------------------------------------- */

const meta = {
  product: "Meridian Health — Clinical Operations Platform",
  environment: "prototype",
  generatedAt: new Date(NOW).toISOString(),
  seed: SEED,
  counts: {
    doctors: doctors.length,
    patients: patients.length,
    appointments: appointments.length,
    consultations: consultations.length,
    medicalHistory: medicalHistory.length,
    notifications: notifications.length,
    conversations: conversations.length,
    messages: messages.length,
    activityLogs: activityLogs.length,
  },
};

mkdirSync(OUT_DIR, { recursive: true });
const files = {
  "doctors.json": doctors,
  "patients.json": patients,
  "appointments.json": appointments,
  "consultations.json": consultations,
  "medical-history.json": medicalHistory,
  "notifications.json": notifications,
  "conversations.json": conversations,
  "messages.json": messages,
  "activity-logs.json": activityLogs,
  "meta.json": meta,
};
for (const [name, data] of Object.entries(files)) {
  writeFileSync(join(OUT_DIR, name), JSON.stringify(data, null, 2) + "\n", "utf8");
}

console.log("Mock data generated in src/data/");
console.table(meta.counts);
