import Link from "next/link";
import { Activity, Check } from "lucide-react";

/** The persistent left-hand marketing panel shown alongside auth forms. */
export function AuthBrandPanel() {
  const points = [
    "AI documentation on every visit",
    "Unified records across your care teams",
    "HIPAA compliant, SOC 2 Type II secure",
  ];

  return (
    <div className="relative hidden overflow-hidden bg-gradient-to-br from-primary via-primary to-primary/80 lg:flex lg:flex-col lg:justify-between lg:p-12">
      {/* decorative glow */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-30 [background:radial-gradient(35rem_35rem_at_15%_0%,white,transparent),radial-gradient(30rem_30rem_at_100%_100%,white,transparent)]"
      />

      <div className="relative">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-primary-foreground"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-white/15 ring-1 ring-inset ring-white/25">
            <Activity className="size-5" strokeWidth={2.5} />
          </span>
          <span className="text-lg font-semibold tracking-[-0.01em]">
            Meridian Health
          </span>
        </Link>
      </div>

      <div className="relative max-w-md">
        <h2 className="text-balance text-3xl font-semibold leading-tight tracking-[-0.02em] text-primary-foreground">
          The calm, secure workspace for modern care teams.
        </h2>
        <ul className="mt-8 space-y-4">
          {points.map((p) => (
            <li key={p} className="flex items-center gap-3 text-primary-foreground/90">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white/15 ring-1 ring-inset ring-white/25">
                <Check className="size-3.5" strokeWidth={3} />
              </span>
              <span className="text-sm">{p}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative rounded-2xl bg-white/10 p-5 ring-1 ring-inset ring-white/15 backdrop-blur-sm">
        <p className="text-sm leading-relaxed text-primary-foreground/90">
          “Meridian gave our cardiology team back hours every day. The AI scribe
          alone changed how we document care.”
        </p>
        <div className="mt-4 flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-full bg-white/20 text-sm font-semibold text-primary-foreground">
            AM
          </span>
          <div>
            <div className="text-sm font-semibold text-primary-foreground">
              Dr. Alicia Moreau
            </div>
            <div className="text-xs text-primary-foreground/75">
              Chief of Cardiology
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
