"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGroup, motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";

import { Brand } from "@/components/layout/brand";
import { UserMenu } from "@/components/layout/user-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DASHBOARD_HOME, navSections, type NavItem } from "@/lib/navigation";
import { cn } from "@/lib/utils";

function useIsActive() {
  const pathname = usePathname();
  return React.useCallback(
    (href: string) => {
      if (href === DASHBOARD_HOME) return pathname === DASHBOARD_HOME;
      return pathname === href || pathname.startsWith(`${href}/`);
    },
    [pathname],
  );
}

function NavLink({
  item,
  collapsed,
  onNavigate,
}: {
  item: NavItem;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const isActive = useIsActive();
  const active = isActive(item.href);
  const Icon = item.icon;

  const link = (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/60",
        collapsed && "justify-center px-0",
        active
          ? "bg-sidebar-accent text-sidebar-accent-foreground"
          : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
      )}
    >
      {active && (
        <motion.span
          layoutId="sidebar-active"
          transition={{ type: "spring", stiffness: 400, damping: 32 }}
          className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-primary"
        />
      )}
      <Icon
        className={cn(
          "size-[1.15rem] shrink-0 transition-colors",
          active ? "text-primary" : "text-current",
        )}
        strokeWidth={2}
      />
      {!collapsed && <span className="flex-1 truncate">{item.title}</span>}
    </Link>
  );

  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{link}</TooltipTrigger>
        <TooltipContent side="right">{item.title}</TooltipContent>
      </Tooltip>
    );
  }

  return link;
}

/**
 * The inner content of the sidebar (brand, nav groups, footer). Shared by the
 * desktop rail and the mobile drawer so both stay perfectly in sync.
 */
export function SidebarBody({
  collapsed = false,
  onNavigate,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const groupId = React.useId();
  return (
    <LayoutGroup id={groupId}>
      <div className="flex h-full flex-col">
        <div
          className={cn(
            "flex h-16 items-center border-b border-sidebar-border px-4",
            collapsed && "justify-center px-0",
          )}
        >
          <Brand collapsed={collapsed} />
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {navSections.map((section, i) => (
          <div key={section.label ?? `section-${i}`} className="space-y-1">
            {section.label && !collapsed && (
              <p className="px-3 pb-1 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground/70">
                {section.label}
              </p>
            )}
            {section.label && collapsed && i > 0 && (
              <div className="mx-auto my-2 h-px w-6 bg-sidebar-border" />
            )}
            {section.items.map((item) => (
              <NavLink
                key={item.href}
                item={item}
                collapsed={collapsed}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        ))}
      </nav>

      {!collapsed && (
        <div className="px-3 py-3">
          <div className="flex items-center gap-2.5 rounded-lg bg-primary-subtle/60 px-3 py-2.5">
            <ShieldCheck className="size-4 shrink-0 text-primary" />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-xs font-semibold text-foreground">
                HIPAA compliant
              </p>
              <p className="truncate text-[0.6875rem] text-muted-foreground">
                All systems operational
              </p>
            </div>
          </div>
        </div>
      )}

        <div className="border-t border-sidebar-border p-2">
          <UserMenu variant={collapsed ? "compact" : "full"} />
        </div>
      </div>
    </LayoutGroup>
  );
}

/** Desktop-only fixed sidebar rail with collapse animation. */
export function Sidebar({ collapsed }: { collapsed: boolean }) {
  return (
    <aside
      data-collapsed={collapsed}
      className={cn(
        "sticky top-0 hidden h-dvh shrink-0 border-r border-sidebar-border bg-sidebar transition-[width] duration-300 ease-in-out lg:block",
        collapsed ? "w-[4.75rem]" : "w-[16.5rem]",
      )}
    >
      <SidebarBody collapsed={collapsed} />
    </aside>
  );
}
