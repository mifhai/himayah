/**
 * Laporan lama untuk halaman Angka. Isinya hanya yang dihitung: bulan, provinsi, bentuk, dan ketepatan waktunya.
 * Semuanya rekaan, bukan data Kementerian Agama atau lembaga mana pun.
 */
import type { BentukKekerasanId } from "@/lib/himayah/juknis";

export interface ArsipAngka {
  /** YYYY-MM menurut WIB */
  bulan: string;
  provinsi: string;
  bentuk: BentukKekerasanId[];
  /** Jam sejak laporan diterima sampai korban dipastikan aman */
  amanJam: number;
  /** Jam sampai dirujuk ke UPTD PPA dan polisi; kosong bila tidak wajib */
  rujukJam?: number;
  /** Punya penanggung jawab pada hari laporan diterima */
  hariSama: boolean;
  selesai: boolean;
}

const arsip = (bulan: string, provinsi: string, bentuk: BentukKekerasanId[], amanJam: number, rujukJam?: number, sisa: Partial<Pick<ArsipAngka, "hariSama" | "selesai">> = {}): ArsipAngka => ({
  bulan,
  provinsi,
  bentuk,
  amanJam,
  rujukJam,
  hariSama: true,
  selesai: true,
  ...sisa,
});

export const ARSIP_ANGKA: ArsipAngka[] = [
  arsip("2026-07", "Jawa Timur", ["seksual"], 20, 40),
  arsip("2026-07", "Jawa Barat", ["perundungan"], 6),
  arsip("2026-07", "Jawa Timur", ["fisik"], 30, 90, { hariSama: false }),
  arsip("2026-07", "Jawa Tengah", ["perundungan"], 10),
  arsip("2026-07", "Lampung", ["psikis"], 12),
  arsip("2026-08", "Jawa Barat", ["seksual"], 18, 52),
  arsip("2026-08", "Jawa Timur", ["perundungan"], 8),
  arsip("2026-08", "Jawa Tengah", ["fisik"], 22, 60),
  arsip("2026-08", "Banten", ["perundungan", "psikis"], 14),
  arsip("2026-08", "Jawa Barat", ["psikis"], 9),
  arsip("2026-08", "Sumatera Utara", ["seksual"], 28, 70),
  arsip("2026-09", "Jawa Timur", ["seksual"], 16, 48),
  arsip("2026-09", "Jawa Barat", ["perundungan"], 7),
  arsip("2026-09", "Jawa Tengah", ["perundungan"], 11),
  arsip("2026-09", "Jawa Timur", ["psikis"], 20),
  arsip("2026-09", "DI Yogyakarta", ["fisik"], 19, 66),
  arsip("2026-09", "Jawa Barat", ["fisik", "perundungan"], 21, 58),
  arsip("2026-09", "Banten", ["seksual"], 26, 71),
  arsip("2026-10", "Jawa Barat", ["seksual"], 12, 44),
  arsip("2026-10", "Jawa Timur", ["perundungan"], 9),
  arsip("2026-10", "Jawa Tengah", ["seksual"], 15, 50),
  arsip("2026-10", "Sulawesi Selatan", ["perundungan"], 13),
  arsip("2026-10", "Jawa Barat", ["perundungan"], 5),
  arsip("2026-10", "Nusa Tenggara Barat", ["fisik"], 22, 64),
  arsip("2026-11", "Jawa Timur", ["perundungan"], 10),
  arsip("2026-11", "Jawa Tengah", ["perundungan", "psikis"], 8),
  arsip("2026-11", "Jawa Barat", ["seksual"], 14, 39, { selesai: false }),
  arsip("2026-11", "Banten", ["perundungan"], 17),
  arsip("2026-11", "Jawa Timur", ["fisik"], 21, 69, { selesai: false }),
  arsip("2026-11", "Jawa Tengah", ["psikis"], 12),
  arsip("2026-11", "Jawa Barat", ["penelantaran"], 19),
  arsip("2026-11", "Aceh", ["perundungan"], 16),
];
