/**
 * ============================================================================
 *  Current-user helper for the app shell.
 *
 *  Provides a light fallback identity for chrome (avatar, name) when there's
 *  no active session. All live data comes from the appointments store and the
 *  doctor directory.
 * ============================================================================
 */

import doctorsJson from "@/data/doctors.json";
import type { Doctor } from "@/lib/types";

const doctors = doctorsJson as unknown as Doctor[];
const me = doctors[0];

export const currentUser = {
  id: me.id,
  name: me.fullName,
  email: me.email,
  role: "Attending Physician",
  team: me.department,
};
