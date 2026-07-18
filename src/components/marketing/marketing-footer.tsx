import Link from "next/link";

import { Brand } from "@/components/layout/brand";

export function MarketingFooter() {
  return (
    <footer className="border-t border-border/60 bg-muted/20">
      <div className="mx-auto w-full max-w-[80rem] px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm space-y-3">
            <Brand />
            <p className="text-sm leading-relaxed text-muted-foreground">
              Book secure one-to-one video consultations with trusted doctors —
              every visit transcribed live and summarized by AI.
            </p>
            <p className="text-xs text-muted-foreground/80">
              HIPAA compliant · End-to-end encrypted
            </p>
          </div>

          <div className="flex gap-16">
            <div>
              <h4 className="text-sm font-semibold text-foreground">Patients</h4>
              <ul className="mt-3 space-y-2.5">
                <li>
                  <Link href="/doctors" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                    Find a doctor
                  </Link>
                </li>
                <li>
                  <Link href="/login?role=patient" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                    Patient sign in
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-foreground">Doctors</h4>
              <ul className="mt-3 space-y-2.5">
                <li>
                  <Link href="/login?role=doctor" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                    Provider sign in
                  </Link>
                </li>
                <li>
                  <Link href="/demo" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                    How it works
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-border/60 pt-6">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Meridian · Demonstration prototype
          </p>
        </div>
      </div>
    </footer>
  );
}
