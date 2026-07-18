/**
 * ============================================================================
 *  Simulated consultation scripts + summary generation (client-safe, light).
 *
 *  Live consultations play one of these realistic, name-agnostic doctor↔patient
 *  scripts (chosen by specialty). When a consultation ends, a concise summary
 *  is generated deterministically from the appointment + script. No real speech
 *  recognition, no backend — this simulates the AI transcription experience.
 * ============================================================================
 */

export interface ScriptTurn {
  role: "doctor" | "patient";
  text: string;
}

export interface GeneratedSummary {
  overview: string;
  keyPoints: string[];
  assessment: string;
  plan: string;
  sentiment: string;
  confidence: number;
  model: string;
}

const GENERAL: ScriptTurn[] = [
  { role: "doctor", text: "Hi, thanks for joining. Can you hear and see me clearly?" },
  { role: "patient", text: "Yes, the video is clear. Thank you for seeing me today." },
  { role: "doctor", text: "Of course. So tell me — what's been going on and what brought you in?" },
  { role: "patient", text: "I've been feeling off for about a week — low energy, and some discomfort that comes and goes." },
  { role: "doctor", text: "I'm sorry to hear that. On a scale of one to ten, how would you rate it at its worst?" },
  { role: "patient", text: "Maybe a six. It's worse in the evenings, and it eases when I rest." },
  { role: "doctor", text: "Understood. Have you noticed anything that makes it better or worse — food, activity, stress?" },
  { role: "patient", text: "It seems worse after a busy day. I've also not been sleeping well." },
  { role: "doctor", text: "That's helpful. Any fever, and are you taking any medications currently?" },
  { role: "patient", text: "No fever. Just the occasional over-the-counter painkiller when it flares up." },
  { role: "doctor", text: "Okay. Let's talk through a plan. I'd like you to track when the symptoms appear over the next week." },
  { role: "patient", text: "That makes sense. Should I be worried about anything in particular?" },
  { role: "doctor", text: "If the discomfort becomes severe, is accompanied by breathlessness, or doesn't settle, contact us right away." },
  { role: "patient", text: "Got it. I'll keep an eye on it and note anything that changes." },
  { role: "doctor", text: "Great. I'll send a summary of everything we discussed, and we can schedule a follow-up if needed." },
  { role: "patient", text: "Thank you, I really appreciate the time and the clear explanation." },
];

const CARDIOLOGY: ScriptTurn[] = [
  { role: "doctor", text: "Hello, good to see you. Before we start — are you comfortable and somewhere quiet?" },
  { role: "patient", text: "Yes, I'm all set. Thanks for making the time." },
  { role: "doctor", text: "Let's begin. You mentioned some chest tightness — can you describe what it feels like?" },
  { role: "patient", text: "It's a pressure across my chest, mostly when I climb stairs or walk quickly." },
  { role: "doctor", text: "Does it ease when you stop and rest? And does it spread to your arm, jaw, or back?" },
  { role: "patient", text: "It settles when I rest. Sometimes there's a little ache in my left arm." },
  { role: "doctor", text: "Thank you. Any palpitations, dizziness, or shortness of breath alongside it?" },
  { role: "patient", text: "A bit short of breath on exertion, but no dizziness." },
  { role: "doctor", text: "Have you been keeping track of your blood pressure at home?" },
  { role: "patient", text: "Yes — it's been running a little high in the mornings." },
  { role: "doctor", text: "Okay. Given the pattern, I'd like to arrange an ECG and review it with you." },
  { role: "patient", text: "That sounds sensible. Is there anything I should avoid in the meantime?" },
  { role: "doctor", text: "Avoid heavy exertion, cut back on salt, and if the pressure is severe or lasts, seek care immediately." },
  { role: "patient", text: "Understood. I'll take it easy and monitor my readings." },
  { role: "doctor", text: "Perfect. I'll write up a summary and we'll plan a follow-up once we have the results." },
  { role: "patient", text: "Thank you so much for the thorough explanation." },
];

const ENDOCRINOLOGY: ScriptTurn[] = [
  { role: "doctor", text: "Hi there, thanks for joining the call. How have you been feeling overall?" },
  { role: "patient", text: "Honestly, quite tired lately, and I've been more thirsty than usual." },
  { role: "doctor", text: "Thanks for sharing. How long has the fatigue and thirst been going on?" },
  { role: "patient", text: "A few weeks now. I've also been needing the bathroom more often." },
  { role: "doctor", text: "Have you noticed any changes in your weight or appetite over that time?" },
  { role: "patient", text: "A little weight loss, and my appetite has been up and down." },
  { role: "doctor", text: "Do you have a family history of diabetes or thyroid problems?" },
  { role: "patient", text: "My mother has type 2 diabetes, yes." },
  { role: "doctor", text: "That's useful context. I'd recommend some bloodwork to check your glucose and thyroid." },
  { role: "patient", text: "Okay. Is there anything I should change in the meantime?" },
  { role: "doctor", text: "Stay well hydrated, keep meals balanced, and note any episodes of dizziness or blurred vision." },
  { role: "patient", text: "Will do. Should I be concerned about these symptoms?" },
  { role: "doctor", text: "They're worth checking, but very manageable. The tests will give us a clear picture." },
  { role: "patient", text: "That's reassuring, thank you." },
  { role: "doctor", text: "I'll summarize everything and we'll review the results together at a follow-up." },
  { role: "patient", text: "Sounds great. Thanks for the guidance." },
];

const NEUROLOGY: ScriptTurn[] = [
  { role: "doctor", text: "Hello, thanks for joining. I understand you've been getting headaches?" },
  { role: "patient", text: "Yes, recurring headaches, and occasionally I feel a bit dizzy." },
  { role: "doctor", text: "Can you describe the headaches — where they are, and whether they throb or feel like pressure?" },
  { role: "patient", text: "Mostly on one side, and they throb. Bright light makes them worse." },
  { role: "doctor", text: "How often are they happening, and how long do they last?" },
  { role: "patient", text: "A couple of times a week, lasting a few hours each time." },
  { role: "doctor", text: "Any nausea, visual changes, or numbness before or during the headaches?" },
  { role: "patient", text: "Sometimes a little nausea, and I feel a bit off balance." },
  { role: "doctor", text: "Thank you. Are you getting enough sleep and staying hydrated?" },
  { role: "patient", text: "Sleep has been irregular, and I probably don't drink enough water." },
  { role: "doctor", text: "Let's start with a headache diary — note triggers, timing, and severity." },
  { role: "patient", text: "Okay. Is there anything that should prompt me to seek urgent help?" },
  { role: "doctor", text: "A sudden severe headache, weakness, or trouble speaking — those warrant immediate care." },
  { role: "patient", text: "Understood. I'll track everything and watch for those signs." },
  { role: "doctor", text: "Great. I'll send a summary and we'll review the diary at your follow-up." },
  { role: "patient", text: "Thank you for taking the time to explain it all." },
];

const SCRIPTS: Record<string, ScriptTurn[]> = {
  Cardiology: CARDIOLOGY,
  Endocrinology: ENDOCRINOLOGY,
  Neurology: NEUROLOGY,
  General: GENERAL,
};

/** Pick a realistic script based on the doctor's specialty. */
export function getLiveScript(specialty: string): ScriptTurn[] {
  return SCRIPTS[specialty] ?? GENERAL;
}

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/** Generate a concise, non-diagnostic AI summary from an appointment + script. */
export function generateSummary(args: {
  patientFirstName: string;
  doctorShort: string;
  specialty: string;
  reason: string;
  durationMinutes: number;
}): GeneratedSummary {
  const { patientFirstName, doctorShort, specialty, reason, durationMinutes } = args;
  const reasonLower = reason.trim().replace(/\.$/, "").toLowerCase();

  return {
    overview: `${patientFirstName} attended a ${durationMinutes}-minute online ${specialty.toLowerCase()} consultation with ${doctorShort} regarding ${reasonLower}. Current symptoms and relevant history were reviewed, and a clear plan was agreed.`,
    keyPoints: [
      `Reason for visit: ${reason}.`,
      `${doctorShort} reviewed the presenting symptoms and their pattern over time.`,
      "Self-care guidance and warning signs to watch for were discussed.",
      "A follow-up online consultation was offered if symptoms change or persist.",
    ],
    assessment: `${doctorShort} noted the reported symptoms are consistent with ${patientFirstName}'s concern and recommended monitoring with the agreed plan.`,
    plan: "Continue current care, track symptoms over the coming week, and book a follow-up online consultation if anything worsens.",
    sentiment: "positive",
    confidence: 0.9 + (hash(reason + patientFirstName) % 7) / 100,
    model: "meridian-scribe-v2",
  };
}
