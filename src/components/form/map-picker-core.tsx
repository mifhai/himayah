"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "@/components/form/map-picker.css";
import { MapLocateButton } from "@/components/form/map-locate-button";
import { MapSearch } from "@/components/form/map-search";
import { Button } from "@/components/ui/button";

export interface MapCoordinate {
  lat: number;
  lng: number;
}

export interface MapPickerProps {
  id: string;
  value: MapCoordinate | null;
  onChange: (value: MapCoordinate | null) => void;
  /** Nama peta untuk pembaca layar */
  label?: string;
  disabled?: boolean;
  invalid?: boolean;
}

const TILE_URL =
  process.env.NEXT_PUBLIC_MAP_TILE_URL ||
  "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>';

const INDONESIA_CENTER: L.LatLngTuple = [-2.5, 118];
const OVERVIEW_ZOOM = 4;
const PIN_ZOOM = 15;

const PIN_ICON = L.divIcon({
  className: "map-picker-pin",
  html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5a8 8 0 0 0-8 8c0 4.9 4.6 8.9 6.7 10.5.8.6 1.8.6 2.6 0C15.4 19.4 20 15.4 20 10.5a8 8 0 0 0-8-8z"/><circle cx="12" cy="10.5" r="3"/></svg>',
  iconSize: [36, 36],
  iconAnchor: [18, 32],
});

function toCoordinate(latLng: L.LatLng): MapCoordinate {
  const { lat, lng } = latLng.wrap();
  return { lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) };
}

/** Peta Leaflet untuk memilih satu titik. Pakai lewat `MapPicker` agar dimuat saat dibutuhkan. */
export function MapPickerCore({
  id,
  value,
  onChange,
  label,
  disabled,
  invalid,
}: MapPickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const lat = value?.lat;
  const lng = value?.lng;
  const hasPin = lat !== undefined && lng !== undefined;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const map = L.map(container, {
      center: INDONESIA_CENTER,
      zoom: OVERVIEW_ZOOM,
      minZoom: 3,
      scrollWheelZoom: false,
    });
    map.attributionControl.setPrefix(false);
    L.tileLayer(TILE_URL, { attribution: TILE_ATTRIBUTION, maxZoom: 19 }).addTo(map);
    mapRef.current = map;

    // Ukuran peta harus dihitung ulang kalau wadahnya berubah, misalnya di dialog.
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(container);

    return () => {
      observer.disconnect();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || disabled) return;

    const handleClick = ({ latlng }: L.LeafletMouseEvent) =>
      onChange(toCoordinate(latlng));
    map.on("click", handleClick);

    return () => {
      map.off("click", handleClick);
    };
  }, [disabled, onChange]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (lat === undefined || lng === undefined) {
      markerRef.current?.remove();
      markerRef.current = null;
      return;
    }

    const isNewPin = !markerRef.current;
    if (markerRef.current) markerRef.current.setLatLng([lat, lng]);
    else markerRef.current = L.marker([lat, lng], { icon: PIN_ICON }).addTo(map);

    if (isNewPin || !map.getBounds().contains([lat, lng])) {
      map.setView([lat, lng], Math.max(map.getZoom(), PIN_ZOOM));
    }
  }, [lat, lng]);

  useEffect(() => {
    const marker = markerRef.current;
    if (!marker || !hasPin || disabled) return;

    const handleDragEnd = () => onChange(toCoordinate(marker.getLatLng()));
    marker.dragging?.enable();
    marker.on("dragend", handleDragEnd);

    return () => {
      marker.dragging?.disable();
      marker.off("dragend", handleDragEnd);
    };
  }, [hasPin, disabled, onChange]);

  const moveTo = (nextLat: number, nextLng: number) => {
    const map = mapRef.current;
    map?.setView([nextLat, nextLng], Math.max(map.getZoom(), PIN_ZOOM));
    onChange(toCoordinate(L.latLng(nextLat, nextLng)));
  };

  return (
    <div className="space-y-2">
      {disabled ? null : (
        // Daftar hasil pencarian mengikuti lebar baris ini, bukan hanya kolom cari.
        <div className="relative flex gap-2">
          <MapSearch onSelect={(place) => moveTo(place.lat, place.lng)} />
          <MapLocateButton onLocate={moveTo} />
        </div>
      )}
      <div
        ref={containerRef}
        id={id}
        role="application"
        aria-label={label}
        className="map-picker"
        data-editable={disabled ? undefined : true}
        data-invalid={invalid || undefined}
      />
      <div className="flex min-h-7 items-center justify-between gap-3 text-xs text-muted-foreground">
        <span className="tabular-nums">
          {value
            ? `${value.lat.toFixed(6)}, ${value.lng.toFixed(6)}`
            : disabled
              ? "Koordinat belum diisi"
              : "Cari lokasi atau klik peta untuk memilih titik."}
        </span>
        {value && !disabled ? (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => onChange(null)}
          >
            Hapus titik
          </Button>
        ) : null}
      </div>
    </div>
  );
}
