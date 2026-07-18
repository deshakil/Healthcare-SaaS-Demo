import { FileText, LayoutDashboard, type LucideIcon } from "lucide-react";

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
}

export interface NavSection {
  /** Section heading (omitted for the first, primary group). */
  label?: string;
  items: NavItem[];
}

/** The doctor dashboard home route. */
export const DASHBOARD_HOME = "/dashboard";

export const navSections: NavSection[] = [
  {
    items: [
      { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { title: "Consultation History", href: "/dashboard/history", icon: FileText },
    ],
  },
];

/** Resolve a human-friendly page title for a given pathname. */
export function getNavTitle(pathname: string): string {
  const all = navSections.flatMap((s) => s.items);
  const exact = all.find((i) => i.href === pathname);
  if (exact) return exact.title;
  const partial = all.find(
    (i) => i.href !== DASHBOARD_HOME && pathname.startsWith(i.href),
  );
  if (partial) return partial.title;
  const segment = pathname.split("/").filter(Boolean).pop();
  if (!segment || segment === "dashboard") return "Dashboard";
  return segment.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}
