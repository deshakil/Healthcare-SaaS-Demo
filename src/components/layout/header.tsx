"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { PanelLeft, PanelLeftClose } from "lucide-react";

import { ThemeToggle } from "@/components/layout/theme-toggle";
import { UserMenu } from "@/components/layout/user-menu";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getNavTitle } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export function Header({
  collapsed,
  onToggleCollapse,
  onOpenMobileNav,
}: {
  collapsed: boolean;
  onToggleCollapse: () => void;
  onOpenMobileNav: () => void;
}) {
  const pathname = usePathname();
  const title = getNavTitle(pathname);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-border/70 bg-background/80 px-4 backdrop-blur-xl sm:px-6">
      {/* Mobile: open drawer */}
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={onOpenMobileNav}
        aria-label="Open navigation"
      >
        <PanelLeft className="size-[1.15rem]" />
      </Button>

      {/* Desktop: collapse rail */}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="hidden lg:inline-flex"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <PanelLeft className="size-[1.15rem]" />
            ) : (
              <PanelLeftClose className="size-[1.15rem]" />
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          {collapsed ? "Expand sidebar" : "Collapse sidebar"}
        </TooltipContent>
      </Tooltip>

      <div className="mr-1 hidden min-w-0 flex-col sm:flex">
        <h1 className="truncate text-[0.95rem] font-semibold leading-tight tracking-[-0.01em]">
          {title}
        </h1>
      </div>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        <ThemeToggle />

        <Separator orientation="vertical" className="mx-1 hidden h-6 sm:block" />

        <div className={cn("ml-0.5")}>
          <UserMenu variant="compact" />
        </div>
      </div>
    </header>
  );
}
