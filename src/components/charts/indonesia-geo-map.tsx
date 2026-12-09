"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { AlertCircleIcon } from "@/components/icons";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import {
  MAP_VIEWBOX,
  PROVINCE_LABEL_POSITIONS,
  calculateMapBounds,
  coordinatesToPath,
  mapScale,
  projectToSvg,
  wrapProvinceLabel,
  type GeoData,
  type MapBounds,
  type ProvinceLabelPosition,
  type ProvinceMapDatum,
} from "@/lib/map/indonesia-geo";
import { withBasePath } from "@/lib/base-path";
import { formatNumber } from "@/lib/formatters";
import type { ProvinceMapStat } from "@/types/chart";

const LABEL_WIDTH = 70;
const LABEL_BASE_HEIGHT = 30;
const LABEL_LINE_HEIGHT = 9;

interface IndonesiaGeoMapProps {
  title?: string;
  /** Satu nilai per provinsi */
  data: ProvinceMapStat[];
  /** Satuan nilai di keterangan provinsi aktif, mis. "lembaga" */
  unitLabel?: string;
  loading?: boolean;
  /**
   * Provinsi yang tidak ada di `data` berarti rekapnya belum pernah dihitung, bukan nol (mode tersambung, BO66-01):
   * warnanya netral, tanpa angka, dan ditulis "belum ada data". Tanpa ini provinsi itu bernilai 0 (mode contoh).
   */
  missingAsNoData?: boolean;
  /** Kode provinsi yang ditandai garis tepi, mis. provinsi penugasan Admin Kanwil (BO66-08) */
  highlightCode?: string | null;
}

/** Provinsi di peta: `total` `null` berarti belum ada data. */
interface MapProvince {
  code: string;
  name: string;
  total: number | null;
}

export const NO_MAP_DATA = "belum ada data";

/** Nilai satu provinsi di peta: angkanya, 0 bila tidak ada di data (mode contoh), atau `null` bila itu berarti belum ada data. */
export function provinceTotal(datum: ProvinceMapDatum | undefined, missingAsNoData: boolean): number | null {
  if (datum) return datum.total;
  return missingAsNoData ? null : 0;
}

const totalText = (total: number | null) => (total === null ? NO_MAP_DATA : formatNumber(total));

function ProvinceLabel({
  province,
  position,
  bounds,
}: {
  province: MapProvince;
  position: ProvinceLabelPosition;
  bounds: MapBounds;
}) {
  const { width, height } = MAP_VIEWBOX;
  const anchor = projectToSvg(position.lng, position.lat, bounds, width, height);
  const lineStart = projectToSvg(position.lineLng, position.lineLat, bounds, width, height);
  const lines = wrapProvinceLabel(province.name);
  const boxHeight = LABEL_BASE_HEIGHT + (lines.length - 1) * LABEL_LINE_HEIGHT;
  const boxX = anchor.x - LABEL_WIDTH / 2;
  const boxY = anchor.y - boxHeight / 2;

  return (
    <g>
      <circle cx={lineStart.x} cy={lineStart.y} r={4} fill="var(--map-line)" opacity={0.8} />
      <line
        x1={lineStart.x}
        y1={lineStart.y}
        x2={anchor.x}
        y2={anchor.y}
        stroke="var(--map-line)"
        strokeWidth={2}
      />

      <rect
        x={boxX + 1}
        y={boxY + 1}
        width={LABEL_WIDTH}
        height={boxHeight}
        fill="rgba(0,0,0,0.08)"
      />
      <rect
        x={boxX}
        y={boxY}
        width={LABEL_WIDTH}
        height={boxHeight}
        fill="var(--card)"
        stroke="var(--border)"
        strokeWidth={0.5}
      />
      <line
        x1={boxX}
        y1={boxY + boxHeight}
        x2={boxX + LABEL_WIDTH}
        y2={boxY + boxHeight}
        stroke="var(--map-line)"
        strokeWidth={2}
      />

      {lines.map((line, index) => (
        <text
          key={line}
          x={anchor.x}
          y={boxY + 11 + index * LABEL_LINE_HEIGHT}
          fontSize={7.5}
          fill="var(--muted-foreground)"
          textAnchor="middle"
        >
          {line}
        </text>
      ))}

      <text
        x={anchor.x}
        y={boxY + boxHeight - 5}
        fontSize={11}
        fontWeight={600}
        fill="var(--foreground)"
        textAnchor="middle"
      >
        {/* Tanpa data tidak diberi angka; tanda pisah, bukan 0. */}
        {province.total === null ? "—" : formatNumber(province.total)}
      </text>
    </g>
  );
}

/** Awalan id pola arsiran; tiap peta menambah id-nya sendiri supaya dua peta di satu halaman tidak bentrok (BO84-05). */
const NO_DATA_PATTERN = "peta-belum-ada-data";
const NO_DATA_SWATCH = "repeating-linear-gradient(45deg, var(--muted) 0 2px, var(--muted-foreground) 2px 3px)";

export function IndonesiaGeoMap({
  title = "Sebaran per Provinsi",
  data,
  unitLabel = "data",
  loading = false,
  missingAsNoData = false,
  highlightCode = null,
}: IndonesiaGeoMapProps) {
  const patternId = `${NO_DATA_PATTERN}-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [geoData, setGeoData] = useState<GeoData | null>(null);
  const [geoFailed, setGeoFailed] = useState(false);
  const [activeProvince, setActiveProvince] = useState<MapProvince | null>(null);

  useEffect(() => {
    fetch(withBasePath("/geo-indonesia-province.json"))
      .then((res) => res.json())
      .then((json: GeoData) => setGeoData(json))
      .catch(() => setGeoFailed(true));
  }, []);

  const provinceData = useMemo(() => {
    if (!geoData) return {} as Record<string, ProvinceMapDatum>;

    const mapped: Record<string, ProvinceMapDatum> = {};

    // Data dan bentuk peta sama-sama berkode Kemendagri, jadi digabung lewat kode, bukan nama.
    data.forEach((province) => {
      mapped[province.province_code] = {
        total: province.value,
        name: province.province_name,
      };
    });

    return mapped;
  }, [data, geoData]);
  // Legenda mengikuti rentang datanya, supaya provinsi tidak berwarna sama semua (AW-10).
  const scale = useMemo(
    () => mapScale(data.map((province) => province.value), formatNumber),
    [data]
  );

  if (geoFailed) {
    return (
      <EmptyState framed icon={AlertCircleIcon}>
        Peta sebaran gagal dimuat.
      </EmptyState>
    );
  }

  if (loading || !geoData) {
    return (
      <div className="space-y-4">
        <Skeleton className="mx-auto h-7 w-72" />
        <Skeleton className="mx-auto h-5 w-full max-w-xl" />
        <Skeleton className="h-[420px] w-full rounded-xl" />
      </div>
    );
  }

  // Provinsi tanpa data diarsir, supaya terbedakan dari latar kartu dan dari warna "0"; legendanya menyebutnya.
  const anyNoData = geoData.features.some((feature) => provinceTotal(provinceData[feature.properties.KODE_PROV], missingAsNoData) === null);
  const anyFigure = geoData.features.some((feature) => provinceTotal(provinceData[feature.properties.KODE_PROV], missingAsNoData) !== null);
  const bounds = calculateMapBounds(geoData);
  const { width, height } = MAP_VIEWBOX;
  const provinces = geoData.features.map((feature) => {
    const code = feature.properties.KODE_PROV;
    return {
      feature,
      code,
      name: provinceData[code]?.name ?? feature.properties.PROVINSI,
      total: provinceTotal(provinceData[code], missingAsNoData),
    };
  });

  return (
    <div className="space-y-4">
      <h2 className="text-center text-lg font-semibold">{title}</h2>

      <div role="list" aria-label="Legenda peta" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
        {/* Bila tidak satu provinsi pun punya angka, legenda "0" menyesatkan: yang ada hanya "Belum ada data". */}
        {(anyFigure ? scale.legend : []).map((item) => (
          <div key={item.label} role="listitem" className="flex items-center gap-2 text-sm text-muted-foreground">
            <span
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span>{item.label}</span>
          </div>
        ))}
        {anyNoData ? (
          <div role="listitem" className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="h-3 w-3 rounded-full border border-muted-foreground/60" style={{ backgroundImage: NO_DATA_SWATCH }} />
            <span>Belum ada data</span>
          </div>
        ) : null}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label={title}
      >
        <defs>
          <pattern id={patternId} width={6} height={6} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={6} height={6} fill="var(--muted)" />
            <line x1={0} y1={0} x2={0} y2={6} stroke="var(--muted-foreground)" strokeWidth={1.5} opacity={0.55} />
          </pattern>
        </defs>
        {provinces.map(({ feature, ...province }) => (
          <path
            key={province.code}
            d={coordinatesToPath(
              feature.geometry.coordinates,
              feature.geometry.type,
              bounds,
              width,
              height,
            )}
            fill={province.total === null ? `url(#${patternId})` : scale.color(province.total)}
            stroke={province.code === highlightCode ? "var(--foreground)" : "var(--card)"}
            strokeWidth={province.code === highlightCode ? 2 : 1}
            opacity={activeProvince?.code === province.code ? 0.75 : 1}
            className="cursor-pointer transition-opacity duration-200"
            onMouseEnter={() => setActiveProvince(province)}
            onMouseLeave={() => setActiveProvince(null)}
            onClick={() => setActiveProvince(province)}
          >
            <title>
              {province.name}: {totalText(province.total)}
              {province.code === highlightCode ? " (provinsi penugasan Anda)" : ""}
            </title>
          </path>
        ))}

        <g className="pointer-events-none hidden md:block">
          {provinces.map((province) => {
            const position = PROVINCE_LABEL_POSITIONS[province.code];
            return position ? (
              <ProvinceLabel
                key={province.code}
                province={province}
                position={position}
                bounds={bounds}
              />
            ) : null;
          })}
        </g>
      </svg>

      <p className="text-center text-sm text-muted-foreground" aria-live="polite">
        {activeProvince ? (
          <>
            <span className="font-medium text-foreground">{activeProvince.name}</span>
            {" · "}
            {activeProvince.total === null ? "belum ada data rekap" : (
              <>
                <span className="tabular-nums">{formatNumber(activeProvince.total)}</span> {unitLabel}
              </>
            )}
          </>
        ) : (
          "Arahkan atau ketuk provinsi untuk melihat jumlahnya."
        )}
      </p>

      {/* Padanan peta: terjangkau papan ketik dan pembaca layar, dan terbaca di ponsel yang petanya tanpa label. */}
      <details className="rounded-lg border border-border/60 px-4 py-3">
        <summary className="cursor-pointer rounded-sm text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          Daftar per provinsi
        </summary>
        <ol className="mt-3 grid gap-x-8 gap-y-1.5 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {[...provinces]
            // Yang belum ada datanya di akhir, bukan di antara yang bernilai kecil.
            .sort((a, b) => Number(a.total === null) - Number(b.total === null) || (b.total ?? 0) - (a.total ?? 0) || a.name.localeCompare(b.name, "id"))
            .map((province) => (
              <li key={province.code} className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 truncate">{province.name}</span>
                <span className={province.total === null ? "text-xs text-muted-foreground" : "font-medium tabular-nums"}>{totalText(province.total)}</span>
              </li>
            ))}
        </ol>
      </details>
    </div>
  );
}
