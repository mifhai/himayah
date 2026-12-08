"use client";

import { useState } from "react";
import { toast } from "sonner";
import { LocateIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/formatters";

const LOW_ACCURACY_METERS = 100;
const LOCATE_OPTIONS: PositionOptions = {
  enableHighAccuracy: true,
  timeout: 10_000,
  maximumAge: 60_000,
};

function getLocateErrorMessage(error: GeolocationPositionError) {
  if (error.code === error.PERMISSION_DENIED) {
    return "Izin lokasi ditolak. Aktifkan izin di browser, atau pilih titik di peta.";
  }
  if (error.code === error.TIMEOUT) {
    return "Lokasi terlalu lama didapat. Coba lagi, atau pilih titik di peta.";
  }
  return "Lokasi tidak tersedia. Pilih titik di peta.";
}

interface MapLocateButtonProps {
  onLocate: (lat: number, lng: number) => void;
}

/** Mengisi titik dari lokasi perangkat. Browser meminta izin saat pertama dipakai. */
export function MapLocateButton({ onLocate }: MapLocateButtonProps) {
  const [locating, setLocating] = useState(false);

  const locate = () => {
    if (!navigator.geolocation) {
      toast.error("Browser ini tidak mendukung lokasi. Pilih titik di peta.");
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        onLocate(coords.latitude, coords.longitude);
        if (coords.accuracy > LOW_ACCURACY_METERS) {
          const accuracy = formatNumber(Math.round(coords.accuracy));
          toast.info(
            `Lokasi perkiraan, akurasi sekitar ${accuracy} meter. Geser pin bila perlu.`
          );
        }
      },
      (error) => {
        setLocating(false);
        toast.error(getLocateErrorMessage(error));
      },
      LOCATE_OPTIONS
    );
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={locate}
      loading={locating}
      className="shrink-0"
    >
      <LocateIcon size={16} />
      Lokasi saya
    </Button>
  );
}
