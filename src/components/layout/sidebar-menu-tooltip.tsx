"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface SidebarMenuTooltipProps {
  label: string;
  children: React.ReactNode;
}

export function SidebarMenuTooltip({ label, children }: SidebarMenuTooltipProps) {
  return (
    <Tooltip delayDuration={200}>
      <TooltipTrigger asChild>
        <div className="block w-full">{children}</div>
      </TooltipTrigger>
      <TooltipContent side="right" sideOffset={12} className="z-[200]">
        {label}
      </TooltipContent>
    </Tooltip>
  );
}
