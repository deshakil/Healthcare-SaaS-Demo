"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { AuthLoading } from "@/components/auth/auth-loading";
import { useAuth } from "@/components/providers/auth-provider";
import type { Role } from "@/lib/auth/mock-users";

/**
 * Client-side route guard. Redirects unauthenticated visitors to login. When a
 * `role` is provided, users signed in with a different role are redirected to
 * their own home. When omitted, any authenticated user is allowed (used by the
 * shared consultation workspace, which both doctors and patients can join).
 */
export function RequireAuth({
  role,
  children,
}: {
  role?: Role;
  children: React.ReactNode;
}) {
  const { status, session } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    if (status === "unauthenticated") {
      router.replace(role ? `/login?role=${role}` : "/login");
    } else if (
      status === "authenticated" &&
      session &&
      role &&
      session.role !== role
    ) {
      router.replace(session.role === "doctor" ? "/dashboard" : "/portal");
    }
  }, [status, session, role, router]);

  const authorized =
    status === "authenticated" && !!session && (!role || session.role === role);

  if (!authorized) {
    return <AuthLoading />;
  }

  return <>{children}</>;
}
