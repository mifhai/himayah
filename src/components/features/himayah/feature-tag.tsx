"use client";

import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { PRD_FEATURES, RELEASE_LABEL, type FeatureId } from "@/lib/himayah/prd-features";

/**
 * Penanda fitur PRD yang diwujudkan halaman ini, mis. "GD-1 · Rilis 1". Rilisnya diambil dari usulan
 * urutan PRD; rilis paling awal di antara fitur yang disebut yang ditulis. Daftar lengkapnya muncul saat
 * disorot atau difokus.
 */
export function FeatureTag({ ids }: { ids: FeatureId[] }) {
  const releases = [...new Set(ids.map((id) => PRD_FEATURES[id].release))].sort();
  const first = releases[0] ?? 1;
  const label = `${ids.join(", ")} · ${RELEASE_LABEL[first]}${releases.length > 1 ? "+" : ""}`;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span tabIndex={0} className="inline-flex rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Badge variant={first === 1 ? "info" : "muted"}>{label}</Badge>
        </span>
      </TooltipTrigger>
      <TooltipContent className="max-w-72">
        <span className="mb-1 block font-semibold">Fitur PRD di halaman ini</span>
        {ids.map((id) => (
          <span key={id} className="block">
            {id} {PRD_FEATURES[id].title} · {RELEASE_LABEL[PRD_FEATURES[id].release]}
          </span>
        ))}
      </TooltipContent>
    </Tooltip>
  );
}
