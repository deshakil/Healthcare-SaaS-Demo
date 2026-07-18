"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Stethoscope } from "lucide-react";

import { Brand } from "@/components/layout/brand";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { TooltipProvider } from "@/components/ui/tooltip";

const links = [
  { label: "Find doctors", href: "/doctors" },
  { label: "How it works", href: "/demo" },
];

export function SiteHeader() {
  return (
    <TooltipProvider delayDuration={200}>
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-xl"
      >
        <div className="mx-auto flex h-16 w-full max-w-[80rem] items-center gap-6 px-4 sm:px-6 lg:px-8">
          <Link href="/" aria-label="Meridian home">
            <Brand />
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <ThemeToggle />
            <Button variant="ghost" asChild className="hidden sm:inline-flex">
              <Link href="/login">Sign in</Link>
            </Button>
            <Button asChild>
              <Link href="/doctors">
                <Stethoscope />
                Find a doctor
              </Link>
            </Button>
          </div>
        </div>
      </motion.header>
    </TooltipProvider>
  );
}
