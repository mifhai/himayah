"use client";

import { ChevronRightIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

interface SidebarToggleProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function SidebarToggle({ collapsed, onToggle }: SidebarToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={collapsed ? "Lebarkan menu" : "Ciutkan menu"}
      className={cn(
        "absolute top-1/2 z-50 -right-3.5 flex h-8 w-8 -translate-y-1/2 items-center",
        "rounded-full border border-border bg-sidebar shadow-sm",
        "text-muted-foreground transition-all duration-300 ease-in-out motion-reduce:transition-none",
        "hover:bg-muted hover:text-foreground",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      )}
    >
      <ChevronRightIcon
        size={20} className={cn(
          "-pr-2 transition-transform duration-300 ease-in-out motion-reduce:transition-none",
          !collapsed && "rotate-180"
        )}
      />
    </button>
  );
}
