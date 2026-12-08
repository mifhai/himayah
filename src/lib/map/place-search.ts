import * as z from "zod/mini";
import { listOf, optional, recordOf, text } from "@/lib/api/schema";

const SEARCH_URL =
  process.env.NEXT_PUBLIC_MAP_SEARCH_URL || "https://photon.komoot.io/api/";

/** Batas wilayah Indonesia: barat, selatan, timur, utara. */
const INDONESIA_BBOX = "95,-11,141,6";
const RESULT_LIMIT = "8";

export interface Place {
  id: string;
  name: string;
  /** Wilayah tempat lokasi berada, misalnya kota dan provinsi */
  detail: string;
  lat: number;
  lng: number;
}

const photonFeature = recordOf({
  geometry: recordOf({ coordinates: z.tuple([z.number(), z.number()]) }),
  properties: recordOf({
    osm_type: text(),
    osm_id: z.number(),
    countrycode: optional(z.string()),
    name: optional(z.string()),
    street: optional(z.string()),
    housenumber: optional(z.string()),
    district: optional(z.string()),
    city: optional(z.string()),
    county: optional(z.string()),
    state: optional(z.string()),
  }),
});

// Hasil pencarian pihak ketiga: baris yang dibuang tidak perlu diberitahukan.
const photonResponse = recordOf({ features: listOf(photonFeature, { quiet: true }) });

/** Koordinat yang ditempel dari aplikasi peta, mis. "-6.917464, 107.619125". */
export function parseCoordinatePlace(text: string): Place | null {
  const match = text.match(/^(-?\d{1,2}(?:\.\d+)?)[,\s]\s*(-?\d{1,3}(?:\.\d+)?)$/);
  if (!match) return null;

  const lat = Number(match[1]);
  const lng = Number(match[2]);
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;

  return {
    id: "koordinat",
    name: `${lat}, ${lng}`,
    detail: "Pakai koordinat ini",
    lat,
    lng,
  };
}

function toPlace({ geometry, properties }: z.output<typeof photonFeature>): Place {
  const { name, street, housenumber, district, city, county, state } = properties;
  const [lng, lat] = geometry.coordinates;

  return {
    id: `${properties.osm_type}${properties.osm_id}`,
    name: name ?? [street, housenumber].filter(Boolean).join(" "),
    detail: [district, city ?? county, state].filter(Boolean).join(", "),
    lat,
    lng,
  };
}

/** Lokasi di Indonesia yang cocok dengan teks pencarian, dari layanan Photon. */
export async function searchPlaces(query: string, signal?: AbortSignal) {
  const params = new URLSearchParams({
    q: query,
    limit: RESULT_LIMIT,
    bbox: INDONESIA_BBOX,
    lang: "default",
  });
  const response = await fetch(`${SEARCH_URL}?${params}`, { signal });
  if (!response.ok) throw new Error("Pencarian lokasi gagal");

  const { features } = photonResponse.parse(await response.json());
  const places = features
    .filter((feature) => feature.properties.countrycode === "ID")
    .map(toPlace)
    .filter((place) => place.name);

  // Satu jalan bisa muncul berkali-kali sebagai ruas yang berbeda.
  return [
    ...new Map(
      places.map((place) => [`${place.name}|${place.detail}`, place])
    ).values(),
  ];
}
