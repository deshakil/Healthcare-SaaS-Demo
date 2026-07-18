"use client";

import { useRouter } from "next/navigation";
import { ChevronsUpDown, LogOut } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/components/providers/auth-provider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { currentUser } from "@/lib/mock-data";
import { cn, getInitials } from "@/lib/utils";

export function UserMenu({
  variant = "compact",
  className,
}: {
  /** "compact" = avatar only (header). "full" = avatar + name/role block. */
  variant?: "compact" | "full";
  className?: string;
}) {
  const router = useRouter();
  const { session, logout } = useAuth();

  const name = session?.name ?? currentUser.name;
  const email = session?.email ?? currentUser.email;
  const role = session?.title ?? currentUser.role;
  const initials = session?.initials ?? getInitials(name);

  const handleSignOut = () => {
    logout();
    toast.success("Signed out");
    router.replace("/login");
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className={cn(
            "flex items-center gap-2.5 rounded-xl outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/60",
            variant === "full"
              ? "w-full p-2 hover:bg-accent"
              : "rounded-full p-0.5 hover:opacity-90",
            className,
          )}
          aria-label="Open user menu"
        >
          <Avatar className="size-9 ring-2 ring-primary/15">
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          {variant === "full" && (
            <>
              <span className="min-w-0 flex-1 text-left">
                <span className="block truncate text-sm font-medium text-foreground">
                  {name}
                </span>
                <span className="block truncate text-xs text-muted-foreground">
                  {role}
                </span>
              </span>
              <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />
            </>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-64">
        <div className="flex items-center gap-3 p-2">
          <Avatar className="size-10 ring-2 ring-primary/15">
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{name}</p>
            <p className="truncate text-xs text-muted-foreground">{email}</p>
          </div>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={handleSignOut}>
          <LogOut />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
