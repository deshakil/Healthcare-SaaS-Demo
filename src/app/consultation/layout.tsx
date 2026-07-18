import { RequireAuth } from "@/components/auth/require-auth";
import { TooltipProvider } from "@/components/ui/tooltip";

export default function ConsultationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RequireAuth>
      <TooltipProvider delayDuration={200}>{children}</TooltipProvider>
    </RequireAuth>
  );
}
