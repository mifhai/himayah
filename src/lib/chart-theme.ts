import { BRAND, CHART_COLORS } from "@/lib/constants/brand";

export const chartTheme = {
  color: [...CHART_COLORS.light.category],
  backgroundColor: "transparent",
  textStyle: {
    fontFamily: "var(--font-inter), system-ui, sans-serif",
    color: BRAND.neutralText,
  },
  title: {
    textStyle: { color: BRAND.neutralDark, fontWeight: 600 },
  },
  legend: {
    textStyle: { color: BRAND.neutralText },
  },
  grid: {
    left: 12,
    right: 12,
    top: 48,
    bottom: 12,
    containLabel: true,
  },
  tooltip: {
    backgroundColor: "#fff",
    borderColor: BRAND.border,
    borderWidth: 1,
    textStyle: { color: BRAND.neutralDark },
  },
};

/** Warna teks dan garis grafik ditulis untuk tema terang, lalu diganti lewat peta ini. */
const DARK_CHART_COLORS: Record<string, string> = {
  [BRAND.neutralDark.toLowerCase()]: "#cdd9e5",
  [BRAND.neutralText.toLowerCase()]: "#909dab",
  [BRAND.border.toLowerCase()]: "#444c56",
  "#f1f5f9": "#2d333b",
  "#fff": "#2d333b",
  "#64748b": "#909dab",
  "#0f172a": "#cdd9e5",
  "#cbd5e1": "#545d68",
};

export function toDarkChartOption<T>(value: T): T {
  if (typeof value === "string") {
    return (DARK_CHART_COLORS[value.toLowerCase()] ?? value) as T;
  }
  if (Array.isArray(value)) return value.map(toDarkChartOption) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, toDarkChartOption(item)])
    ) as T;
  }
  return value;
}
