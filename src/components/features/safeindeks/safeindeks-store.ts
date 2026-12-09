/**
 * Keadaan prototipe SAFEINDEKS dan Rapor PRA: jawaban penilaian mandiri, RTL, laporan semesteran, instrumen
 * PRA, dan isian Rapor PRA. Disimpan di memori halaman supaya alur lintas halaman bisa didemokan (jawaban
 * Belum langsung melahirkan RTL, persetujuan pimpinan terlihat saat berganti peran) dan kembali ke data
 * contoh begitu halaman dimuat ulang. Ganti dengan API begitu backend tersedia; komponen cukup memakai hook
 * dan aksi di bawah.
 */
import { useSyncExternalStore } from "react";
import type { LaporanIsi } from "@/components/features/safeindeks/laporan-semesteran-data";
import { DEMO_NOW_ISO } from "@/lib/himayah/clock";
import {
  INSTRUMEN_DRAF,
  ISIAN_LAIN_AWAL,
  type DimensiIsianLain,
  type DimensiPraId,
  type IndikatorLevel,
  type LevelPra,
} from "@/lib/himayah/demo/pra";
import { RTL_AWAL, rtlLengkap, type RencanaTindakLanjut } from "@/lib/himayah/demo/rtl";
import {
  JAWABAN_LABEL,
  PENILAIAN_2026,
  type SafeindeksAnswer,
  type SafeindeksJawaban,
} from "@/lib/himayah/demo/safeindeks";
import { SAFEINDEKS_PERNYATAAN } from "@/lib/himayah/juknis";
import { onDemoReset } from "@/lib/himayah/demo-store";

export type LaporanStatus = "draf" | "disetujui" | "dikirim";

export interface SafeindeksDemoState {
  answers: SafeindeksAnswer[];
  penilaian: { status: "draf" | "dikirim"; dikirimAt?: string; dikirimOleh?: string };
  rtl: RencanaTindakLanjut[];
  laporan: {
    status: LaporanStatus;
    disetujuiAt?: string;
    disetujuiOleh?: string;
    dikirimAt?: string;
    dikirimOleh?: string;
    /** Isi laporan yang dikunci saat disetujui pimpinan */
    isi?: LaporanIsi;
  };
  instrumen: { status: "menunggu" | "disahkan"; disahkanAt?: string; isi: Record<DimensiPraId, IndikatorLevel[]> };
  rapor: { isianLain: Record<DimensiIsianLain, { level: LevelPra; bukti: string }>; diajukanAt?: string; diajukanOleh?: string };
}

const ANSWERS_AWAL: SafeindeksAnswer[] = PENILAIAN_2026.answers;

const INITIAL: SafeindeksDemoState = {
  answers: ANSWERS_AWAL,
  penilaian: { status: PENILAIAN_2026.status === "draf" ? "draf" : "dikirim" },
  rtl: RTL_AWAL,
  laporan: { status: "draf" },
  instrumen: { status: "menunggu", isi: INSTRUMEN_DRAF },
  rapor: { isianLain: ISIAN_LAIN_AWAL },
};

let state = INITIAL;
const listeners = new Set<() => void>();

function setState(update: (current: SafeindeksDemoState) => SafeindeksDemoState) {
  state = update(state);
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Mengembalikan penilaian, RTL, laporan, dan instrumen ke data contoh awal. */
export function resetSafeindeksDemo() {
  setState(() => INITIAL);
}

export function useSafeindeksDemo(): SafeindeksDemoState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => INITIAL
  );
}

/** Jawaban awal dari data contoh, untuk menandai jawaban otomatis yang diubah tim. */
export function jawabanAwal(id: string): SafeindeksAnswer | undefined {
  return ANSWERS_AWAL.find((answer) => answer.id === id);
}

export function pernyataanById(id: string) {
  return SAFEINDEKS_PERNYATAAN.find((item) => item.id === id);
}

/** RTL yang memuat pernyataan ini, bila ada. */
export function rtlUntukPernyataan(rtl: RencanaTindakLanjut[], id: string): RencanaTindakLanjut | undefined {
  return rtl.find((item) => item.sumber.jenis === "safeindeks" && item.sumber.pernyataan.includes(id));
}

export function ringkasRtl(rtl: RencanaTindakLanjut[]) {
  return {
    total: rtl.length,
    lengkap: rtl.filter(rtlLengkap).length,
    selesai: rtl.filter((item) => item.status === "selesai").length,
    berjalan: rtl.filter((item) => item.status === "berjalan").length,
    belum: rtl.filter((item) => item.status === "belum").length,
  };
}

/** Asal RTL dalam satu kalimat, mis. "Tinjauan pascakasus K-2026-006" (hanya nomor kasus, tanpa isinya). */
export function sumberLabel(sumber: RencanaTindakLanjut["sumber"]): string {
  if (sumber.jenis === "safeindeks") return `Penilaian mandiri, pernyataan ${sumber.pernyataan.join(", ")}`;
  if (sumber.jenis === "pascakasus") return `Tinjauan pascakasus ${sumber.nomorKasus}`;
  return `Survei santri semester ${sumber.semester}`;
}

/** Warna skor SAFEINDEKS: 80% ke atas hijau, 50–79% kuning, di bawahnya jingga. */
export function skorTone(skor: number): "success" | "warning" | "severe" {
  if (skor >= 80) return "success";
  if (skor >= 50) return "warning";
  return "severe";
}

export function nextRtlId(rtl: RencanaTindakLanjut[]): string {
  const last = Math.max(0, ...rtl.map((item) => Number(item.id.replace("RTL-", "")) || 0));
  return `RTL-${String(last + 1).padStart(2, "0")}`;
}

function temuanOtomatis(answer: SafeindeksAnswer, jawaban: SafeindeksJawaban): string {
  const pernyataan = pernyataanById(answer.id);
  const bukti = answer.bukti ? ` Bukti: ${answer.bukti.teks}.` : "";
  return `Pernyataan ${answer.id} bernilai ${JAWABAN_LABEL[jawaban]}: ${pernyataan?.text ?? ""}${bukti}`;
}

const isRtlOtomatisUntuk = (item: RencanaTindakLanjut, id: string) =>
  !!item.otomatis && item.sumber.jenis === "safeindeks" && item.sumber.pernyataan.length === 1 && item.sumber.pernyataan[0] === id;

/**
 * Mengubah jawaban satu pernyataan. Jawaban yang diubah harus dikonfirmasi tim lagi. Jawaban Belum dan
 * Sebagian yang belum masuk RTL mana pun langsung melahirkan RTL baru (IX-3, Lampiran 1); RTL otomatis yang
 * belum disentuh tim dihapus lagi bila jawabannya menjadi Sudah.
 */
export function setJawaban(id: string, jawaban: SafeindeksJawaban) {
  setState((current) => {
    const answer = current.answers.find((item) => item.id === id);
    if (!answer) return current;
    const answers = current.answers.map((item) => (item.id === id ? { ...item, jawaban, dikonfirmasi: false } : item));
    let rtl = current.rtl;
    if (jawaban === "sudah") {
      rtl = rtl.filter((item) => !isRtlOtomatisUntuk(item, id));
    } else {
      const covering = rtlUntukPernyataan(rtl, id);
      if (!covering) {
        rtl = [
          ...rtl,
          {
            id: nextRtlId(rtl),
            temuan: temuanOtomatis(answer, jawaban),
            status: "belum",
            sumber: { jenis: "safeindeks", pernyataan: [id] },
            otomatis: true,
          },
        ];
      } else if (isRtlOtomatisUntuk(covering, id)) {
        rtl = rtl.map((item) => (item.id === covering.id ? { ...item, temuan: temuanOtomatis(answer, jawaban) } : item));
      }
    }
    return { ...current, answers, rtl };
  });
}

export function konfirmasiJawaban(id: string) {
  setState((current) => ({
    ...current,
    answers: current.answers.map((item) => (item.id === id ? { ...item, dikonfirmasi: true } : item)),
  }));
}

export function setCatatan(id: string, catatan: string) {
  setState((current) => ({
    ...current,
    answers: current.answers.map((item) => (item.id === id ? { ...item, catatan: catatan || undefined } : item)),
  }));
}

export function kirimPenilaian(oleh: string) {
  setState((current) => ({ ...current, penilaian: { status: "dikirim", dikirimAt: DEMO_NOW_ISO, dikirimOleh: oleh } }));
}

/** Menyimpan RTL yang diubah tim. RTL yang sudah disentuh tidak lagi dihapus otomatis. */
export function simpanRtl(rtl: RencanaTindakLanjut) {
  setState((current) => ({
    ...current,
    rtl: current.rtl.map((item) => (item.id === rtl.id ? { ...rtl, otomatis: false } : item)),
  }));
}

/** Menambah RTL baru, mis. dari hasil survei; mengembalikan nomornya. */
export function tambahRtl(rtl: Omit<RencanaTindakLanjut, "id">): string {
  const id = nextRtlId(state.rtl);
  setState((current) => ({ ...current, rtl: [...current.rtl, { ...rtl, id }] }));
  return id;
}

/** Pimpinan menyetujui laporan; isinya dikunci per saat itu (keputusan 7 PRD). */
export function setujuiLaporan(oleh: string, isi: LaporanIsi) {
  setState((current) => ({
    ...current,
    laporan: { status: "disetujui", disetujuiAt: DEMO_NOW_ISO, disetujuiOleh: oleh, isi },
  }));
}

export function kirimLaporan(oleh: string) {
  setState((current) => ({
    ...current,
    laporan: { ...current.laporan, status: "dikirim", dikirimAt: DEMO_NOW_ISO, dikirimOleh: oleh },
  }));
}

export function sahkanInstrumen() {
  setState((current) => ({ ...current, instrumen: { ...current.instrumen, status: "disahkan", disahkanAt: DEMO_NOW_ISO } }));
}

export function ubahIndikator(dimensi: DimensiPraId, indikator: IndikatorLevel[]) {
  setState((current) => ({
    ...current,
    instrumen: { ...current.instrumen, isi: { ...current.instrumen.isi, [dimensi]: indikator } },
  }));
}

export function ubahIsianLain(dimensi: DimensiIsianLain, isian: { level: LevelPra; bukti: string }) {
  setState((current) => ({
    ...current,
    rapor: { ...current.rapor, isianLain: { ...current.rapor.isianLain, [dimensi]: isian } },
  }));
}

export function ajukanRapor(oleh: string) {
  setState((current) => ({ ...current, rapor: { ...current.rapor, diajukanAt: DEMO_NOW_ISO, diajukanOleh: oleh } }));
}

// "Atur ulang data contoh" di menu Prototipe ikut mengembalikan keadaan modul ini.
onDemoReset(resetSafeindeksDemo);
