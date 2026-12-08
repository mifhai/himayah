"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

export type { MapCoordinate } from "@/components/form/map-picker-core";

/** Leaflet butuh browser, jadi peta baru dimuat saat dipakai. */
export const MapPicker = dynamic(
  () =>
    import("@/components/form/map-picker-core").then(
      (module) => module.MapPickerCore
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[23rem] w-full rounded-md" />,
  }
);
