import { useTheme } from "next-themes";
import { CHART_COLORS } from "@/lib/constants/brand";

/** Warna grafik sesuai tema aktif. */
export function useChartColors() {
  const { resolvedTheme } = useTheme();
  return CHART_COLORS[resolvedTheme === "dark" ? "dark" : "light"];
}
