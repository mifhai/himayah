/**
 * Hitungan tanggal per hari untuk halaman SAFEGUARD Rilis 2–3, dihitung dari "saat ini" prototipe
 * (`DEMO_NOW_ISO`), bukan jam perangkat, supaya tampilan server dan browser sama.
 */
import { DEMO_NOW_ISO, demoNow } from "@/lib/himayah/clock";
import { WEEKDAY_LABEL, type Weekday } from "@/lib/himayah/workdays";
import { formatDateId } from "@/lib/formatters";
import { jakartaToday } from "@/lib/today";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Hari ini prototipe dalam WIB, "YYYY-MM-DD". `DEMO_NOW_ISO` ditulis dengan zona +07:00. */
export const HARI_INI = DEMO_NOW_ISO.slice(0, 10);

/** Hari ini prototipe sebagai `Date` lokal, untuk `minDate`/`maxDate` di `DateField`. */
export function hariIniLokal(): Date {
  return jakartaToday(demoNow());
}

function toUtc(tanggal: string): number {
  const [year = 1970, month = 1, day = 1] = tanggal.slice(0, 10).split("-").map(Number);
  return Date.UTC(year, month - 1, day);
}

/** Selisih hari kalender; positif bila `sampai` sesudah `dari`. */
export function selisihHari(dari: string, sampai: string): number {
  return Math.round((toUtc(sampai) - toUtc(dari)) / DAY_MS);
}

export function tambahHari(tanggal: string, hari: number): string {
  return new Date(toUtc(tanggal) + hari * DAY_MS).toISOString().slice(0, 10);
}

/** Tanggal yang sama beberapa bulan kemudian; tanggal 31 menjadi akhir bulan bila bulannya lebih pendek. */
export function tambahBulan(tanggal: string, bulan: number): string {
  const [year = 1970, month = 1, day = 1] = tanggal.slice(0, 10).split("-").map(Number);
  const lastDay = new Date(Date.UTC(year, month - 1 + bulan + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month - 1 + bulan, Math.min(day, lastDay))).toISOString().slice(0, 10);
}

/** "sisa 5 hari", "hari ini", atau "lewat 3 hari" dari hari ini prototipe. */
export function sisaHariTeks(tanggal: string): string {
  const days = selisihHari(HARI_INI, tanggal);
  if (days === 0) return "hari ini";
  return days > 0 ? `sisa ${days} hari` : `lewat ${-days} hari`;
}

/** "Sabtu, 19 Desember 2026". */
export function formatHariTanggal(tanggal: string): string {
  const day = new Date(toUtc(tanggal)).getUTCDay() as Weekday;
  return `${WEEKDAY_LABEL[day]}, ${formatDateId(tanggal)}`;
}

/** "Januari 2025" dari "2025-01". */
export function formatBulanTahun(bulan: string): string {
  const [year = 1970, month = 1] = bulan.split("-").map(Number);
  return new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(year, month - 1, 1))
  );
}

/**
 * Batas panjang isian di halaman ini. Kolom database HIMAYAH belum ditetapkan; pindahkan ke
 * `TEXT_LIMITS` di `@/lib/text-limits` begitu kontraknya ada.
 */
export const BATAS_ISIAN = {
  nama: 120,
  judul: 150,
  tempat: 150,
  catatan: 1000,
} as const;
