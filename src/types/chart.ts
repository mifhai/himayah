export type ChartTone = "success" | "warning" | "severe" | "danger" | "critical" | "done" | "neutral";

export interface ChartDataPoint {
  name: string;
  value: number;
  /** Warna yang menyatakan keadaan */
  tone?: ChartTone;
  [key: string]: string | number | undefined;
}

/** Satu nilai per provinsi untuk peta Indonesia. */
export interface ProvinceMapStat {
  province_code: string;
  province_name: string;
  value: number;
}
