"use client";

import { cn } from "@/lib/utils";

interface SidebarCollapsibleTextProps {
  children: React.ReactNode;
  collapsed: boolean;
  mobile?: boolean;
  className?: string;
}

/** Teks yang memudar & menyusut saat sidebar di-collapse */
export function SidebarCollapsibleText({
  children,
  collapsed,
  mobile = false,
  className,
}: SidebarCollapsibleTextProps) {
  const hidden = collapsed && !mobile;

  return (
    <span
      className={cn(
        "inline-block overflow-hidden whitespace-nowrap transition-all duration-300 ease-in-out motion-reduce:transition-none",
        hidden ? "max-w-0 opacity-0" : "max-w-[220px] opacity-100",
        className
      )}
      aria-hidden={hidden}
    >
      {children}
    </span>
  );
}

export const SIDEBAR_TRANSITION_CLASS =
  "transition-[width,padding] duration-300 ease-in-out motion-reduce:transition-none";
