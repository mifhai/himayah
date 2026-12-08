"use client";

import { AppLogo } from "@/components/layout/app-logo";
import { SIDEBAR_TRANSITION_CLASS } from "@/components/layout/sidebar-collapsible-text";
import { cn } from "@/lib/utils";

interface SidebarBrandProps {
  collapsed?: boolean;
}

export function SidebarBrand({ collapsed = false }: SidebarBrandProps) {
  return (
    <div
      className={cn(
        "relative flex h-14 shrink-0 items-center justify-center overflow-hidden px-4",
        SIDEBAR_TRANSITION_CLASS,
        collapsed && "px-2"
      )}
    >
      <div
        className={cn(
          "absolute inset-0 flex items-center justify-center transition-opacity duration-300 ease-in-out motion-reduce:transition-none",
          collapsed ? "opacity-100" : "pointer-events-none opacity-0"
        )}
      >
        <AppLogo variant="icon" priority />
      </div>
      <div
        className={cn(
          "flex w-full items-center justify-center transition-opacity duration-300 ease-in-out motion-reduce:transition-none",
          collapsed ? "pointer-events-none opacity-0" : "opacity-100"
        )}
      >
        <AppLogo variant="sidebar" priority />
      </div>
    </div>
  );
}
