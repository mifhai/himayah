/**
 * Keadaan prototipe modul Pantauan: perubahan yang dibuat peran wilayah selama demo, mis. level awal
 * yang diimpor, telaah laporan kasus berat, putusan sampel, dan catatan petugas laporan langsung.
 * Disimpan di memori halaman saja: bertahan saat berpindah halaman, hilang saat dimuat ulang. Perubahan
 * pada kasus PP Darul Hikmah tidak disimpan di sini tetapi lewat `updateCase` dan `logAccess`, supaya
 * pesantren melihat hal yang sama.
 */
import { useSyncExternalStore } from "react";
import type { CaseRecord } from "@/lib/himayah/cases";
import type { AccessLogEntry } from "@/lib/himayah/demo-store";
import {
  PETUGAS_LAPORAN_LANGSUNG,
  PUTUSAN_SAMPEL_AWAL,
  TELAAH_AWAL,
  VERIFIKASI_LEVEL_AWAL,
  type LayananWilayah,
  type PasanganSahabat,
  type PetugasLaporanLangsung,
  type PutusanSampel,
  type StatusTelaah,
  type VerifikasiLevel,
  type Visitasi,
} from "@/lib/himayah/demo/wilayah";
import type { Role } from "@/lib/himayah/roles";
import { onDemoReset } from "@/lib/himayah/demo-store";

export interface CatatanPetugas {
  id: string;
  at: string;
  oleh: string;
  jenis: "catatan" | "koordinasi";
  teks: string;
  /** Penerima catatan koordinasi, mis. "Ketua Satgas PP Darul Hikmah" */
  kepada?: string;
}

export interface Telaah {
  status: StatusTelaah;
  at: string;
  oleh: string;
  pertanyaan?: string;
}

export interface PantauanState {
  /** Level awal hasil impor, per id pesantren */
  levelAwal: Record<string, number>;
  imporLevel?: { at: string; oleh: string; jumlah: number };
  ringkasanDitinjau: Partial<Record<Role, { oleh: string; at: string }>>;
  /** Perubahan laporan langsung dari pesantren lain (bukan register contoh PP Darul Hikmah) */
  kasusLokal: Record<string, Partial<CaseRecord>>;
  catatan: Record<string, CatatanPetugas[]>;
  identitasDibuka: Record<string, { at: string; alasan: string }>;
  /** Kasus yang pembukaannya sudah dicatat selama halaman terbuka */
  kasusDibuka: string[];
  /** Jejak akses laporan langsung dari pesantren lain, terpisah dari jejak akses PP Darul Hikmah */
  aksesLokal: AccessLogEntry[];
  petugas: PetugasLaporanLangsung[];
  /** `${role}:${id laporan}` */
  telaah: Record<string, Telaah>;
  /** Pengingat yang sudah dikirim: kunci bebas, nilainya saat dikirim */
  pengingat: Record<string, string>;
  sampel: Record<string, Record<string, PutusanSampel>>;
  sampelSelesai: Record<string, string>;
  verifikasiLevel: Record<string, VerifikasiLevel>;
  beritaAcara?: { nomor: string; at: string; jumlah: number; oleh: string };
  sesiKalibrasi: { id: string; tanggal: string; catatan: string; at: string }[];
  visitasi: Record<string, Partial<Visitasi>>;
  visitasiBaru: Visitasi[];
  pasanganBaru: PasanganSahabat[];
  kegiatanBaru: Record<string, { tanggal: string; judul: string }[]>;
  rujukan: Record<string, Partial<LayananWilayah>>;
  rujukanBaru: LayananWilayah[];
}

const INITIAL: PantauanState = {
  levelAwal: {},
  ringkasanDitinjau: {},
  kasusLokal: {},
  catatan: {},
  identitasDibuka: {},
  kasusDibuka: [],
  aksesLokal: [],
  petugas: PETUGAS_LAPORAN_LANGSUNG.petugas,
  telaah: TELAAH_AWAL,
  pengingat: {},
  sampel: PUTUSAN_SAMPEL_AWAL,
  sampelSelesai: {},
  verifikasiLevel: VERIFIKASI_LEVEL_AWAL,
  sesiKalibrasi: [],
  visitasi: {},
  visitasiBaru: [],
  pasanganBaru: [],
  kegiatanBaru: {},
  rujukan: {},
  rujukanBaru: [],
};

let state: PantauanState = INITIAL;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function updatePantauan(update: (current: PantauanState) => PantauanState) {
  state = update(state);
  for (const listener of listeners) listener();
}

/** Mengembalikan telaah, sampel, impor, dan catatan petugas ke data contoh awal. */
export function resetPantauan() {
  updatePantauan(() => INITIAL);
}

export function usePantauan(): PantauanState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => INITIAL
  );
}

let sequence = 0;

/** Id sederhana untuk entri baru selama demo. */
export function idBaru(prefix: string): string {
  sequence += 1;
  return `${prefix}-${sequence}`;
}

// "Atur ulang data contoh" di menu Prototipe ikut mengembalikan keadaan modul ini.
onDemoReset(resetPantauan);
