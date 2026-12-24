/** Pembantu halaman kasus: batas isian, tanggal WIB untuk formulir, dan pencocokan pesantren. Tanpa komponen. */
import { useSyncExternalStore } from "react";
import { lowerFirst } from "@/lib/formatters";
import { DEMO_NOW_ISO, MS } from "@/lib/himayah/clock";
import { pesantrenById, type Pesantren } from "@/lib/himayah/demo/pesantren";
import { BENTUK_KEKERASAN } from "@/lib/himayah/juknis";
import type { Kasus } from "@/lib/himayah/kasus";

/**
 * Batas panjang isian kasus. `TEXT_LIMITS` belum punya kunci kolom kasus; angka ini dipindah ke sana begitu skema
 * database kasus ditetapkan.
 */
export const LIMITS = { uraian: 5000, catatan: 1000, alasan: 500, singkat: 160, pesan: 1000 } as const;

/** Kunci tab yang sedang dibuka di halaman satu kasus (`useSessionState`). */
export const kunciTabKasus = (id: string) => `kasus/${id}/tab`;

const noopSubscribe = () => () => {};

/**
 * Halaman kasus baru digambar sesudah hidrasi: server tidak tahu akun yang sedang dipakai, jadi isi kasus tidak boleh
 * ikut tergambar di HTML server.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
}

/** Nama dan wilayah pesantren sebuah kasus, juga bila pesantrennya belum terdaftar di SIMTREN. */
export function tempatKasus(kasus: Pick<Kasus, "pesantrenId" | "pesantrenLain">): { nama: string; wilayah: string; pesantren?: Pesantren } {
  const pesantren = kasus.pesantrenId ? pesantrenById(kasus.pesantrenId) : undefined;
  if (pesantren) return { nama: pesantren.nama, wilayah: pesantren.kabko, pesantren };
  return { nama: kasus.pesantrenLain || "Pesantren belum diketahui", wilayah: "Belum dicocokkan" };
}

/** Bentuk kekerasan dalam satu baris, mis. "Kekerasan fisik, perundungan". */
export function teksBentuk(kasus: Pick<Kasus, "bentuk">): string {
  const judul = kasus.bentuk.map((id) => BENTUK_KEKERASAN.find((item) => item.id === id)?.title ?? id);
  if (!judul.length) return "Belum dipastikan";
  return judul.map((item, index) => (index ? lowerFirst(item) : item)).join(", ");
}

const WIB = 7 * MS.HOUR;

export function wibDate(iso: string = DEMO_NOW_ISO): string {
  return new Date(Date.parse(iso) + WIB).toISOString().slice(0, 10);
}

export function wibTime(iso: string = DEMO_NOW_ISO): string {
  return new Date(Date.parse(iso) + WIB).toISOString().slice(11, 16).replace(":", ".");
}

/** ISO dari tanggal dan jam WIB ("09.00"), atau `null` bila jamnya tidak terbaca atau belum terjadi. */
export function toWibIso(date: string, time: string): string | null {
  const match = /^(\d{1,2})[.:](\d{2})$/.exec(time.trim());
  if (!date || !match) return null;
  const jam = Number(match[1]);
  const menit = Number(match[2]);
  if (jam > 23 || menit > 59) return null;
  const at = new Date(`${date}T${String(jam).padStart(2, "0")}:${String(menit).padStart(2, "0")}:00+07:00`);
  if (Number.isNaN(at.getTime()) || at.getTime() > Date.parse(DEMO_NOW_ISO)) return null;
  return at.toISOString();
}

export const WAKTU_SALAH = "Isi tanggal dan jam yang sudah lewat, mis. 09.00.";
