export interface GeoFeature {
  type: string;
  properties: {
    KODE_PROV: string;
    PROVINSI: string;
  };
  geometry: {
    type: string;
    coordinates: unknown;
  };
}

export interface GeoData {
  type: string;
  features: GeoFeature[];
}

export interface MapBounds {
  minLng: number;
  maxLng: number;
  minLat: number;
  maxLat: number;
}

export interface ProvinceLabelPosition {
  lng: number;
  lat: number;
  /** Titik di provinsi, tempat garis dari kotak label berakhir */
  lineLng: number;
  lineLat: number;
}

export interface ProvinceMapDatum {
  total: number;
  name: string;
}

export const MAP_VIEWBOX = { width: 1200, height: 400 } as const;

/** Kotak label diletakkan di luar pulau supaya tidak saling menimpa. */
export const PROVINCE_LABEL_POSITIONS: Record<string, ProvinceLabelPosition> = {
  "11": { lng: 100.5, lat: 5.8, lineLng: 96.5, lineLat: 5.0 },
  "12": { lng: 95.5, lat: 2.2, lineLng: 99.0, lineLat: 2.5 },
  "13": { lng: 96.5, lat: -1.2, lineLng: 100.0, lineLat: -0.5 },
  "14": { lng: 102.5, lat: 3.8, lineLng: 102.5, lineLat: 0.5 },
  "15": { lng: 106.5, lat: 1.0, lineLng: 102.5, lineLat: -1.6 },
  "16": { lng: 100.5, lat: -5.0, lineLng: 104.0, lineLat: -3.2 },
  "17": { lng: 98.5, lat: -3.2, lineLng: 102.0, lineLat: -3.8 },
  "18": { lng: 100.5, lat: -6.8, lineLng: 104.5, lineLat: -5.4 },
  "19": { lng: 109.5, lat: -3.5, lineLng: 106.1, lineLat: -2.2 },
  "21": { lng: 106.5, lat: 3.5, lineLng: 104.5, lineLat: 1.5 },
  "31": { lng: 109.5, lat: -5.5, lineLng: 106.8, lineLat: -6.5 },
  "32": { lng: 105.5, lat: -10.2, lineLng: 107.6, lineLat: -7.0 },
  "33": { lng: 109.0, lat: -10.0, lineLng: 109.6, lineLat: -7.5 },
  "34": { lng: 112.2, lat: -10.2, lineLng: 110.4, lineLat: -8.0 },
  "35": { lng: 115.5, lat: -10.5, lineLng: 112.5, lineLat: -7.5 },
  "36": { lng: 104.0, lat: -8.2, lineLng: 105.8, lineLat: -6.5 },
  "51": { lng: 117.0, lat: -6.8, lineLng: 115.2, lineLat: -8.3 },
  "52": { lng: 119.0, lat: -10.5, lineLng: 116.5, lineLat: -8.9 },
  "53": { lng: 129.0, lat: -10.7, lineLng: 124.5, lineLat: -9.8 },
  "61": { lng: 110.0, lat: 2.8, lineLng: 110.1, lineLat: -0.5 },
  "62": { lng: 113.3, lat: -4.9, lineLng: 113.0, lineLat: -2.2 },
  "63": { lng: 116.9, lat: -4.9, lineLng: 115.3, lineLat: -3.3 },
  "64": { lng: 118.5, lat: 1.5, lineLng: 116.5, lineLat: 0.5 },
  "65": { lng: 113.6, lat: 3.5, lineLng: 116.0, lineLat: 2.5 },
  "71": { lng: 124.5, lat: 3.0, lineLng: 124.3, lineLat: 0.7 },
  "72": { lng: 124.5, lat: -2.0, lineLng: 121.0, lineLat: -1.3 },
  "73": { lng: 122.0, lat: -6.5, lineLng: 120.5, lineLat: -2.5 },
  "74": { lng: 125.5, lat: -5.0, lineLng: 122.0, lineLat: -4.0 },
  "75": { lng: 121.5, lat: 2.5, lineLng: 122.5, lineLat: 0.7 },
  "76": { lng: 118.3, lat: -0.5, lineLng: 119.3, lineLat: -2.3 },
  "81": { lng: 130.0, lat: -5.5, lineLng: 129.5, lineLat: -3.1 },
  "82": { lng: 128.4, lat: 3.5, lineLng: 128.0, lineLat: 0.7 },
  "91": { lng: 136.5, lat: -0.5, lineLng: 138.5, lineLat: -2.5 },
  "92": { lng: 133.5, lat: 0.5, lineLng: 133.8, lineLat: -2.6 },
  "93": { lng: 139.0, lat: -10.0, lineLng: 139.5, lineLat: -6.5 },
  "94": { lng: 136.0, lat: -7.5, lineLng: 136.5, lineLat: -3.9 },
  "95": { lng: 140.0, lat: 0.5, lineLng: 139.5, lineLat: -4.5 },
  "96": { lng: 131.6, lat: 2.4, lineLng: 131.0, lineLat: -0.3 },
};

export interface MapScale {
  legend: { color: string; label: string }[];
  color: (total: number) => string;
}

/**
 * Legenda yang mengikuti rentang datanya (AW-10): nol, lalu tiga rentang sama lebar sampai angka
 * terbesar. Rentang tetap 1–2.000 dan seterusnya membuat semua provinsi berwarna sama bila
 * angkanya kecil, seperti di data contoh. Kelas yang tidak mungkin terisi dipangkas: dengan angka terbesar 1 legenda
 * hanya memuat 0 dan 1, bukan rentang di atasnya.
 */
export function mapScale(totals: readonly number[], format: (value: number) => string = String): MapScale {
  const max = Math.max(0, ...totals);
  if (max <= 0) {
    return { legend: [{ color: "var(--map-empty)", label: "0" }], color: () => "var(--map-empty)" };
  }
  const a = Math.max(1, Math.ceil(max / 3));
  const b = Math.max(a + 1, Math.ceil((2 * max) / 3));
  const range = (from: number, until: number) => (from === until ? format(from) : `${format(from)}–${format(until)}`);
  return {
    legend: [
      { color: "var(--map-empty)", label: "0" },
      { color: "var(--map-low)", label: range(1, a) },
      ...(max > a ? [{ color: "var(--map-mid)", label: range(a + 1, Math.min(b, max)) }] : []),
      ...(max > b ? [{ color: "var(--map-high)", label: max === b + 1 ? format(max) : `>${format(b)}` }] : []),
    ],
    color: (total) =>
      total <= 0 ? "var(--map-empty)" : total <= a ? "var(--map-low)" : total <= b ? "var(--map-mid)" : "var(--map-high)",
  };
}

export function calculateMapBounds(geoData: GeoData): MapBounds {
  let minLng = Infinity;
  let maxLng = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;

  const processCoords = (coords: unknown): void => {
    if (!Array.isArray(coords)) return;

    if (typeof coords[0] === "number" && typeof coords[1] === "number") {
      minLng = Math.min(minLng, coords[0]);
      maxLng = Math.max(maxLng, coords[0]);
      minLat = Math.min(minLat, coords[1]);
      maxLat = Math.max(maxLat, coords[1]);
      return;
    }

    coords.forEach(processCoords);
  };

  geoData.features.forEach((feature) => {
    processCoords(feature.geometry.coordinates);
  });

  const lngPadding = (maxLng - minLng) * 0.05;
  const latPadding = (maxLat - minLat) * 0.05;

  return {
    minLng: minLng - lngPadding,
    maxLng: maxLng + lngPadding,
    minLat: minLat - latPadding,
    maxLat: maxLat + latPadding,
  };
}

export function projectToSvg(
  lng: number,
  lat: number,
  bounds: MapBounds,
  width: number,
  height: number,
) {
  const x = ((lng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) * width;
  const y = height - ((lat - bounds.minLat) / (bounds.maxLat - bounds.minLat)) * height;
  return { x, y };
}

function processRing(
  ring: number[][],
  bounds: MapBounds,
  width: number,
  height: number,
) {
  return ring
    .map(([lng = 0, lat = 0], index) => {
      const { x, y } = projectToSvg(lng, lat, bounds, width, height);
      return `${index === 0 ? "M" : "L"} ${x},${y}`;
    })
    .join(" ");
}

export function coordinatesToPath(
  coords: unknown,
  type: string,
  bounds: MapBounds,
  width: number,
  height: number,
): string {
  if (type === "Polygon") {
    return (coords as number[][][])
      .map((ring) => `${processRing(ring, bounds, width, height)} Z`)
      .join(" ");
  }

  if (type === "MultiPolygon") {
    return (coords as number[][][][])
      .map((polygon) =>
        polygon.map((ring) => `${processRing(ring, bounds, width, height)} Z`).join(" "),
      )
      .join(" ");
  }

  return "";
}

export function wrapProvinceLabel(name: string, maxLength = 12, maxLines = 3): string[] {
  const words = name.split(" ");
  const lines: string[] = [];
  let currentLine = "";

  words.forEach((word, index) => {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (testLine.length > maxLength && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }

    if (index === words.length - 1) {
      lines.push(currentLine);
    }
  });

  return lines.slice(0, maxLines);
}
