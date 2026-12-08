import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Sisa hari kalender dari `today` sampai tanggal `YYYY-MM-DD`: 0 pada hari itu sendiri dan
 * negatif sesudahnya. Dihitung per tanggal lokal, bukan dari tengah malam UTC yang di WIB
 * jatuh pukul 07.00, supaya hari terakhir masih terhitung berlaku.
 */
export function daysUntil(dateText: string, today: Date): number | null {
  const target = Date.parse(`${dateText.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(target)) return null;
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((target - todayUtc) / DAY_MS);
}

/** Id rekaman dari URL atau akun: bilangan positif. */
export function isValidId(id: number | undefined): id is number {
  return Number.isFinite(id) && (id ?? 0) > 0;
}

/** Record label → daftar opsi untuk select, radio, dan filter. */
export function toOptions<T extends string>(
  labels: Record<T, string>
): { value: T; label: string }[] {
  return (Object.keys(labels) as T[]).map((value) => ({
    value,
    label: labels[value],
  }));
}

/**
 * Label pilihan, atau kodenya sendiri bila kodenya belum dikenal FE. Nilai baru dari database,
 * mis. kategori geografis yang belum ada di daftar, tetap tampil, bukan kosong.
 */
export function labelOf<T extends string>(labels: Record<T, string>, value: T): string {
  return (labels as Record<string, string | undefined>)[value] ?? value;
}

/**
 * Pilihan ganda dengan satu pilihan yang berdiri sendiri, mis. "Tidak ada": memilihnya
 * menghapus pilihan lain, dan memilih yang lain menghapusnya.
 */
export function pickExclusive<T extends string>(
  current: readonly T[],
  next: readonly T[],
  exclusive: T
): T[] {
  const added = next.find((item) => !current.includes(item));
  return added === exclusive ? [exclusive] : next.filter((item) => item !== exclusive);
}
