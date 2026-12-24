export type ChartTone = "success" | "warning" | "severe" | "danger" | "critical" | "done" | "neutral";

export interface ChartDataPoint {
  name: string;
  value: number;
  /** Warna yang menyatakan keadaan */
  tone?: ChartTone;
  /** Periodenya belum selesai, mis. bulan berjalan */
  partial?: boolean;
  [key: string]: string | number | boolean | undefined;
}

/** Satu nilai per provinsi untuk peta Indonesia. */
export interface ProvinceMapStat {
  province_code: string;
  province_name: string;
  value: number;
}
