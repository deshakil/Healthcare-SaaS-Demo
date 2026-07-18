import type { Metadata } from "next";

import { DoctorDashboard } from "@/components/dashboard/doctor-dashboard";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return <DoctorDashboard />;
}
