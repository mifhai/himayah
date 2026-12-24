"use client";

import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { PRD_FEATURES, type FeatureId } from "@/lib/himayah/prd-features";

/** Penanda fitur PRD yang diwujudkan halaman ini, mis. "Fitur 4". Namanya muncul saat disorot atau difokus. */
export function FeatureTag({ ids }: { ids: FeatureId[] }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span tabIndex={0} className="inline-flex rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Badge variant="muted">Fitur {ids.join(", ")}</Badge>
        </span>
      </TooltipTrigger>
      <TooltipContent className="max-w-72">
        <span className="mb-1 block font-semibold">Fitur PRD di halaman ini</span>
        {ids.map((id) => (
          <span key={id} className="block">
            {id}. {PRD_FEATURES[id]}
          </span>
        ))}
      </TooltipContent>
    </Tooltip>
  );
}
