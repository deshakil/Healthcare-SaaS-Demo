"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  HeartPulse,
  Loader2,
  Lock,
  Mail,
  Stethoscope,
} from "lucide-react";

import { useAuth } from "@/components/providers/auth-provider";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DEMO_PASSWORD,
  dashboardPathForRole,
  demoAccount,
  type Role,
} from "@/lib/auth/mock-users";
import { cn } from "@/lib/utils";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const roles: { value: Role; label: string; icon: typeof Stethoscope }[] = [
  { value: "doctor", label: "Provider", icon: Stethoscope },
  { value: "patient", label: "Patient", icon: HeartPulse },
];

type Status = "idle" | "submitting" | "success";

export function LoginForm({ initialRole = "doctor" }: { initialRole?: Role }) {
  const router = useRouter();
  const { login, status: authStatus, session } = useAuth();

  const [role, setRole] = React.useState<Role>(initialRole);
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [remember, setRemember] = React.useState(true);
  const [errors, setErrors] = React.useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = React.useState<string | null>(null);
  const [status, setStatus] = React.useState<Status>("idle");

  // If already signed in, send the user to their dashboard.
  React.useEffect(() => {
    if (authStatus === "authenticated" && session) {
      router.replace(dashboardPathForRole(session.role));
    }
  }, [authStatus, session, router]);

  const validate = () => {
    const next: { email?: string; password?: string } = {};
    if (!email.trim()) next.email = "Email is required.";
    else if (!EMAIL_RE.test(email.trim())) next.email = "Enter a valid email address.";
    if (!password) next.password = "Password is required.";
    else if (password.length < 6) next.password = "Password must be at least 6 characters.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!validate()) return;

    setStatus("submitting");
    const result = await login({ email, password, role, remember });

    if (result.ok) {
      setStatus("success");
      setTimeout(() => router.replace(dashboardPathForRole(role)), 700);
    } else {
      setStatus("idle");
      setFormError(result.error ?? "Something went wrong. Please try again.");
    }
  };

  const fillDemo = () => {
    const acc = demoAccount(role);
    setEmail(acc.email);
    setPassword(DEMO_PASSWORD);
    setErrors({});
    setFormError(null);
  };

  const busy = status !== "idle";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-[-0.02em]">Welcome back</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Sign in to your Meridian account to continue.
        </p>
      </div>

      {/* Role switcher */}
      <div className="mb-6 grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
        {roles.map((r) => {
          const active = role === r.value;
          return (
            <button
              key={r.value}
              type="button"
              onClick={() => {
                setRole(r.value);
                setFormError(null);
              }}
              className={cn(
                "relative flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition-colors",
                active ? "text-primary" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {active && (
                <motion.span
                  layoutId="role-indicator"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  className="absolute inset-0 rounded-lg bg-card shadow-soft"
                />
              )}
              <span className="relative flex items-center gap-2">
                <r.icon className="size-4" />
                {r.label}
              </span>
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <AnimatePresence>
          {formError && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>{formError}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="space-y-1.5">
          <Label htmlFor="email">Email address</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="pl-9"
              value={email}
              disabled={busy}
              aria-invalid={!!errors.email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
              }}
            />
          </div>
          {errors.email && (
            <p className="text-xs text-destructive">{errors.email}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
            <PasswordInput
              id="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              className="pl-9"
              value={password}
              disabled={busy}
              aria-invalid={!!errors.password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
              }}
            />
          </div>
          {errors.password && (
            <p className="text-xs text-destructive">{errors.password}</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Checkbox
            id="remember"
            checked={remember}
            onCheckedChange={(v) => setRemember(v === true)}
            disabled={busy}
          />
          <Label htmlFor="remember" className="cursor-pointer font-normal text-muted-foreground">
            Keep me signed in
          </Label>
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {status === "submitting" && <Loader2 className="animate-spin" />}
          {status === "success" && <CheckCircle2 />}
          {status === "idle" && "Sign in"}
          {status === "submitting" && "Signing you in…"}
          {status === "success" && "Welcome back"}
        </Button>
      </form>

      {/* Demo helper */}
      <div className="mt-5 rounded-xl border border-dashed border-border bg-muted/40 p-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-foreground">Demo access</p>
            <p className="truncate text-xs text-muted-foreground">
              {demoAccount(role).email} · {DEMO_PASSWORD}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={fillDemo}
            disabled={busy}
          >
            Use demo
          </Button>
        </div>
      </div>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        Doctors and patients sign in here to start or join an AI-transcribed
        consultation.
      </p>
    </motion.div>
  );
}
