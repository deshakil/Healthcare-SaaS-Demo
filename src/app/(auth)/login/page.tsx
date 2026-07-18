import type { Metadata } from "next";

import { LoginForm } from "@/components/auth/login-form";
import type { Role } from "@/lib/auth/mock-users";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const { role } = await searchParams;
  const initialRole: Role = role === "patient" ? "patient" : "doctor";
  return <LoginForm initialRole={initialRole} />;
}
