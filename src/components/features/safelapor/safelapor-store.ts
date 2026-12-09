/**
 * Keadaan modul SAFELAPOR di mode prototipe yang bukan data kasus: direktori rujukan, papan informasi,
 * kanal internal, log pembukaan kotak, tablet bersama, dan petugas penerima laporan. Disimpan di
 * localStorage seperti `demo-store`, supaya perubahan terbawa antarhalaman (mis. kontak baru di Layanan
 * Rujukan langsung bisa dipilih di Rujukan kasus). Ganti dengan API begitu backend tersedia.
 */
import { useSyncExternalStore } from "react";
import { KANAL_PESANTREN } from "@/lib/himayah/demo/safeguard";
import { DIREKTORI_RUJUKAN, type DirektoriRujukan } from "@/lib/himayah/demo/rujukan";
import { KOTAK_LOG_SEED, type KotakLogEntry } from "@/lib/himayah/demo/safelapor";
import { SATGAS } from "@/lib/himayah/demo/people";
import { onDemoReset } from "@/lib/himayah/demo-store";

export interface PapanState {
  /** YYYY-MM-DD */
  dicetak: string;
  dipasang: string[];
  diverifikasi: string;
  verifikasiBerikutnya: string;
  /** Isi papan berubah sesudah dicetak, mis. petugas penerima diganti */
  perluCetakUlang: boolean;
}

export interface SafelaporDemoState {
  version: 1;
  direktori: DirektoriRujukan[];
  /** Usulan perbaikan untuk entri direktori Kankemenag, menurut id entri */
  usulanDirektori: Record<string, string>;
  papan: PapanState;
  kanalAktif: Record<string, boolean>;
  kotak: { id: string; lokasi: string }[];
  kotakLog: KotakLogEntry[];
  tablet: { lokasi: string; aktifSejak: string; bersihMenit: number };
  /** Id anggota Satgas yang dipasang di papan informasi */
  penerima: { L: string; P: string };
}

function seedPenerima(): { L: string; P: string } {
  const receivers = SATGAS.anggota.filter((member) => "penerimaLaporan" in member && member.penerimaLaporan);
  return {
    L: receivers.find((member) => member.jenisKelamin === "L")?.id ?? "s-02",
    P: receivers.find((member) => member.jenisKelamin === "P")?.id ?? "s-01",
  };
}

const INITIAL: SafelaporDemoState = {
  version: 1,
  direktori: DIREKTORI_RUJUKAN,
  usulanDirektori: {},
  papan: {
    dicetak: KANAL_PESANTREN.papanDicetak,
    dipasang: KANAL_PESANTREN.papanDipasang,
    diverifikasi: KANAL_PESANTREN.diverifikasi,
    verifikasiBerikutnya: KANAL_PESANTREN.verifikasiBerikutnya,
    perluCetakUlang: false,
  },
  kanalAktif: Object.fromEntries(KANAL_PESANTREN.internal.map((kanal) => [kanal.id, kanal.aktif])),
  kotak: KANAL_PESANTREN.kotak.map((kotak) => ({ id: kotak.id, lokasi: kotak.lokasi })),
  kotakLog: KOTAK_LOG_SEED,
  tablet: { lokasi: KANAL_PESANTREN.tablet.lokasi, aktifSejak: KANAL_PESANTREN.tablet.aktifSejak, bersihMenit: 2 },
  penerima: seedPenerima(),
};

const STORAGE_KEY = "himayah-demo:safelapor:v1";

let state: SafelaporDemoState = INITIAL;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) state = { ...INITIAL, ...(JSON.parse(raw) as Partial<SafelaporDemoState>) };
  } catch {
    state = INITIAL;
  }
}

function persist() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Penyimpanan diblokir: keadaan tetap berlaku selama halaman terbuka.
  }
}

export function updateSafelaporDemo(update: (current: SafelaporDemoState) => SafelaporDemoState) {
  load();
  state = update(state);
  persist();
  for (const listener of listeners) listener();
}

/** Mengembalikan direktori dan kanal ke data contoh awal. */
export function resetSafelaporDemo() {
  updateSafelaporDemo(() => INITIAL);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    loaded = false;
    load();
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): SafelaporDemoState {
  load();
  return state;
}

function getServerSnapshot(): SafelaporDemoState {
  return INITIAL;
}

export function useSafelaporDemo(): SafelaporDemoState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

// "Atur ulang data contoh" di menu Prototipe ikut mengembalikan keadaan modul ini.
onDemoReset(resetSafelaporDemo);
