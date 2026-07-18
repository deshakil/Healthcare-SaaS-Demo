import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { AuthBrandPanel } from "@/components/auth/auth-brand-panel";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { TooltipProvider } from "@/components/ui/tooltip";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <TooltipProvider delayDuration={200}>
      <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr] xl:grid-cols-[1.15fr_1fr]">
        <AuthBrandPanel />

        <div className="flex min-h-dvh flex-col bg-background bg-app-radial">
          <div className="flex items-center justify-between px-4 py-4 sm:px-6">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-4" />
              Back to home
            </Link>
            <ThemeToggle />
          </div>

          <main id="main-content" className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6">
            <div data-tour="login" className="w-full max-w-sm">
              {children}
            </div>
          </main>

          <footer className="px-4 py-6 text-center text-xs text-muted-foreground sm:px-6">
            <p>
              © {new Date().getFullYear()} Meridian Health · Demonstration
              prototype
            </p>
          </footer>
        </div>
      </div>
    </TooltipProvider>
  );
}
