"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Brand } from "@/components/layout/brand";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { UserMenu } from "@/components/layout/user-menu";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const nav = [
  { title: "Overview", href: "/portal" },
  { title: "Consultation history", href: "/portal/history" },
];

export function PatientShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/portal" ? pathname === "/portal" : pathname.startsWith(href);

  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex min-h-dvh flex-col bg-background bg-app-radial">
        <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
          <div className="mx-auto flex h-16 w-full max-w-[76rem] items-center gap-4 px-4 sm:px-6 lg:px-8">
            <Link href="/portal" aria-label="Patient portal home">
              <Brand />
            </Link>
            <span className="hidden rounded-full bg-primary-subtle px-2.5 py-0.5 text-xs font-medium text-primary sm:inline-flex">
              Patient portal
            </span>

            <nav className="ml-4 hidden items-center gap-1 md:flex">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive(item.href)
                      ? "bg-primary-subtle text-primary"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground",
                  )}
                >
                  {item.title}
                </Link>
              ))}
            </nav>

            <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
              <ThemeToggle />
              <UserMenu variant="compact" />
            </div>
          </div>

          {/* Mobile nav */}
          <div className="flex gap-1 border-t border-border/70 px-4 py-1.5 md:hidden">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                  isActive(item.href)
                    ? "bg-primary-subtle text-primary"
                    : "text-muted-foreground",
                )}
              >
                {item.title}
              </Link>
            ))}
          </div>
        </header>

        <main id="main-content" className="flex-1">
          <div className="mx-auto w-full max-w-[76rem] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </div>
        </main>
      </div>
    </TooltipProvider>
  );
}
