"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";

import { useWalkthrough } from "@/components/providers/walkthrough-provider";
import { Button } from "@/components/ui/button";

const PAD = 10;

export function WalkthroughOverlay() {
  const { active, index, total, step, next, prev, stop } = useWalkthrough();
  const pathname = usePathname();
  const [rect, setRect] = React.useState<DOMRect | null>(null);

  const targetSel = step?.target ? `[data-tour="${step.target}"]` : null;
  const isLast = index === total - 1;

  // Locate + track the spotlight target for the current step.
  React.useEffect(() => {
    if (!active) return;
    if (!targetSel) {
      setRect(null);
      return;
    }

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let tries = 0;

    const measure = (el: Element) => {
      if (!cancelled) setRect(el.getBoundingClientRect());
    };

    const find = () => {
      if (cancelled) return;
      const el = document.querySelector(targetSel);
      if (el) {
        el.scrollIntoView({ block: "center", behavior: "smooth" });
        timer = setTimeout(() => measure(el), 320);
        return;
      }
      tries += 1;
      if (tries < 40) {
        timer = setTimeout(find, 100);
      } else {
        setRect(null); // fall back to a centered callout
      }
    };

    setRect(null);
    find();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [active, index, targetSel, pathname]);

  // Keep the spotlight aligned on resize / scroll.
  React.useEffect(() => {
    if (!active || !targetSel) return;
    const update = () => {
      const el = document.querySelector(targetSel);
      if (el) setRect(el.getBoundingClientRect());
    };
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [active, index, targetSel]);

  // Keyboard controls.
  React.useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") stop();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, next, prev, stop]);

  if (!active || !step) return null;

  const viewportH = typeof window !== "undefined" ? window.innerHeight : 800;
  const calloutAtTop = rect ? rect.top + rect.height / 2 > viewportH * 0.55 : false;

  const calloutPositionClass = !rect
    ? "inset-0 flex items-center justify-center"
    : calloutAtTop
      ? "left-1/2 top-6 -translate-x-1/2"
      : "bottom-6 left-1/2 -translate-x-1/2";

  return (
    <div className="fixed inset-0 z-[200]">
      {/* Click blocker (keeps the tour deterministic) */}
      <div className="absolute inset-0" style={{ pointerEvents: "auto" }} />

      {/* Spotlight or dim backdrop */}
      {rect ? (
        <motion.div
          initial={false}
          animate={{ top: rect.top - PAD, left: rect.left - PAD, width: rect.width + PAD * 2, height: rect.height + PAD * 2 }}
          transition={{ type: "spring", stiffness: 300, damping: 32 }}
          className="pointer-events-none absolute rounded-xl ring-2 ring-primary/70"
          style={{ boxShadow: "0 0 0 100vmax rgba(2,6,23,0.66)" }}
        />
      ) : (
        <div className="absolute inset-0 bg-slate-950/70" />
      )}

      {/* Callout */}
      <div className={`pointer-events-none absolute ${calloutPositionClass}`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={step.id}
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto w-[min(26rem,calc(100vw-2rem))] rounded-2xl border border-border/70 bg-popover p-5 shadow-elevated"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                {step.eyebrow}
              </p>
              <button
                onClick={stop}
                className="-mr-1 -mt-1 rounded-lg p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                aria-label="Exit walkthrough"
              >
                <X className="size-4" />
              </button>
            </div>

            <h3 className="mt-2 text-lg font-semibold tracking-[-0.01em]">{step.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{step.body}</p>

            <div className="mt-5 flex items-center justify-between gap-3">
              {/* Progress dots */}
              <div className="flex items-center gap-1.5">
                {Array.from({ length: total }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 rounded-full transition-all ${
                      i === index ? "w-4 bg-primary" : "w-1.5 bg-muted-foreground/30"
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                {index > 0 && (
                  <Button variant="ghost" size="sm" onClick={prev}>
                    <ArrowLeft />
                    Back
                  </Button>
                )}
                <Button size="sm" onClick={next}>
                  {isLast ? (
                    <>
                      <Check />
                      Finish
                    </>
                  ) : (
                    <>
                      Next
                      <ArrowRight />
                    </>
                  )}
                </Button>
              </div>
            </div>

            <p className="mt-3 text-center text-[0.6875rem] text-muted-foreground/70">
              Step {index + 1} of {total} · Use ← → keys, or Esc to exit
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
