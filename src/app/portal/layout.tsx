import { RequireAuth } from "@/components/auth/require-auth";
import { PatientShell } from "@/components/portal/patient-shell";

export default function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RequireAuth role="patient">
      <PatientShell>{children}</PatientShell>
    </RequireAuth>
  );
}
