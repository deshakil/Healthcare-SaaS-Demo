import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge conditional class names while resolving Tailwind conflicts.
 * The single most-used helper across the design system.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Return initials (max 2 chars) from a full name, for avatar fallbacks. */
export function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/** Format a Date as a compact, human-friendly relative time (e.g. "3m ago"). */
export function formatRelativeTime(date: Date) {
  const seconds = Math.round((Date.now() - date.getTime()) / 1000);
  const ranges: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 60 * 60 * 24 * 365],
    ["month", 60 * 60 * 24 * 30],
    ["week", 60 * 60 * 24 * 7],
    ["day", 60 * 60 * 24],
    ["hour", 60 * 60],
    ["minute", 60],
    ["second", 1],
  ];
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  for (const [unit, secondsInUnit] of ranges) {
    if (Math.abs(seconds) >= secondsInUnit || unit === "second") {
      return rtf.format(-Math.round(seconds / secondsInUnit), unit);
    }
  }
  return "just now";
}

/** Convert a stored "minutes before now" offset into a live Date. */
export function fromOffsetMinutes(minutes: number) {
  return new Date(Date.now() - minutes * 60_000);
}

/**
 * Render a friendly "last visit" style label from a minutes-ago offset.
 * Keeps demo data feeling fresh regardless of when it's viewed.
 */
export function formatClinicalTime(offsetMinutes: number) {
  const date = fromOffsetMinutes(offsetMinutes);
  if (offsetMinutes < 60 * 24) {
    const time = date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
    return `Today, ${time}`;
  }
  if (offsetMinutes < 60 * 48) return "Yesterday";
  const days = Math.round(offsetMinutes / (60 * 24));
  if (days < 7) return `${days} days ago`;
  const weeks = Math.round(days / 7);
  if (weeks < 5) return `${weeks} ${weeks === 1 ? "week" : "weeks"} ago`;
  const months = Math.round(days / 30);
  return `${months} ${months === 1 ? "month" : "months"} ago`;
}
