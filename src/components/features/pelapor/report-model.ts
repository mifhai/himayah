/**
 * Isian formulir pelapor, urutan layarnya, pemeriksaannya, dan cara mengubahnya menjadi `ReportInput` untuk
 * `submitReport`. Tanpa tampilan, supaya `/lapor` dan `/lapor/tablet` memakai aturan yang sama.
 */
import { CHANNEL_LABEL, type ChannelId, type TerlaporKedudukan } from "@/lib/himayah/cases";
import type { ReportInput } from "@/lib/himayah/demo-store";
import {
  KAMU_PILIHAN,
  KAPAN_PILIHAN,
  ORANG_LAIN_PILIHAN,
  PELAPOR_LIMITS,
  PETUGAS_CATATAN,
  SATGAS_PILIHAN,
  SIAPA_PILIHAN,
  TEMPAT_PILIHAN,
  type KamuId,
  type KapanId,
  type OrangLainId,
  type PetugasPilihanId,
  type SiapaId,
  type TempatId,
  type YaTidakTahu,
} from "@/lib/himayah/demo/pelapor";
import type { BentukKekerasanId } from "@/lib/himayah/juknis";
import { formatNumber } from "@/lib/formatters";
import { textLength } from "@/lib/text-limits";
import type { PublicMode } from "./public-frame";

export type BentukPilihan = BentukKekerasanId | "lainnya";

export interface ReportDraft {
  bentuk: BentukPilihan[];
  cerita: string;
  kapan: KapanId | "";
  kapanRinci: string;
  tempat: TempatId | "";
  tempatRinci: string;
  masihTerjadi: YaTidakTahu | "";
  korbanLain: YaTidakTahu | "";
  siapa: SiapaId | "";
  orangLain: OrangLainId | "";
  /** Id anggota Satgas yang dilaporkan, bila dipilih */
  anggotaSatgas: string;
  inisialTerlapor: string;
  /** "kankemenag": pelapor memilih langsung ke Kankemenag (LP-8) */
  tujuan: "satgas" | "kankemenag";
  kamu: KamuId | "";
  jenisKelamin: "L" | "P" | "";
  inisialKorban: string;
  kelas: string;
  asrama: string;
  /** Anonim adalah bawaan */
  tulisNama: "tidak" | "ya";
  nama: string;
  kontak: string;
  petugas: PetugasPilihanId | "";
}

export const EMPTY_DRAFT: ReportDraft = {
  bentuk: [],
  cerita: "",
  kapan: "",
  kapanRinci: "",
  tempat: "",
  tempatRinci: "",
  masihTerjadi: "",
  korbanLain: "",
  siapa: "",
  orangLain: "",
  anggotaSatgas: "",
  inisialTerlapor: "",
  tujuan: "satgas",
  kamu: "",
  jenisKelamin: "",
  inisialKorban: "",
  kelas: "",
  asrama: "",
  tulisNama: "tidak",
  nama: "",
  kontak: "",
  petugas: "",
};

// ---------- Layar dan langkah ----------

export type StepId = "aman" | "kejadian" | "siapa" | "tentang" | "kirim";

export const STEPS: { id: StepId; label: string; shortLabel: string }[] = [
  { id: "aman", label: "Kamu aman", shortLabel: "Aman" },
  { id: "kejadian", label: "Apa yang terjadi", shortLabel: "Cerita" },
  { id: "siapa", label: "Siapa yang melakukannya", shortLabel: "Siapa" },
  { id: "tentang", label: "Tentang kamu", shortLabel: "Kamu" },
  { id: "kirim", label: "Periksa dan kirim", shortLabel: "Kirim" },
];

export type ScreenId =
  | "aman"
  | "bentuk"
  | "cerita"
  | "waktu"
  | "masih"
  | "siapa"
  | "tujuan"
  | "kamu"
  | "korban"
  | "nama"
  | "periksa";

/** Satu pertanyaan per layar bila memungkinkan; tiap layar milik satu langkah di `STEPS`. */
export const SCREENS: { id: ScreenId; step: StepId }[] = [
  { id: "aman", step: "aman" },
  { id: "bentuk", step: "kejadian" },
  { id: "cerita", step: "kejadian" },
  { id: "waktu", step: "kejadian" },
  { id: "masih", step: "kejadian" },
  { id: "siapa", step: "siapa" },
  { id: "tujuan", step: "siapa" },
  { id: "kamu", step: "tentang" },
  { id: "korban", step: "tentang" },
  { id: "nama", step: "tentang" },
  { id: "periksa", step: "kirim" },
];

export function screenIndex(id: ScreenId): number {
  return SCREENS.findIndex((screen) => screen.id === id);
}

// ---------- Pemeriksaan ----------

export type DraftErrors = Partial<Record<keyof ReportDraft, string>>;

const PILIH_DULU = "Pilih salah satu dulu, ya.";

function tooLong(value: string, limit: number): string | undefined {
  return textLength(value) > limit ? `Tulisanmu terlalu panjang. Paling banyak ${formatNumber(limit)} huruf.` : undefined;
}

/** Hanya "Hal lain" yang dipilih: cerita wajib, supaya petugas tahu yang terjadi. */
export function ceritaWajib(draft: ReportDraft): boolean {
  return draft.bentuk.length > 0 && draft.bentuk.every((item) => item === "lainnya");
}

function digitsOf(value: string): number {
  return value.replace(/\D/g, "").length;
}

export function validateScreen(screen: ScreenId, draft: ReportDraft): DraftErrors {
  const errors: DraftErrors = {};
  switch (screen) {
    case "bentuk":
      if (draft.bentuk.length === 0) {
        errors.bentuk = "Pilih paling sedikit satu, ya. Kalau tidak ada yang cocok, pilih \"Hal lain\".";
      }
      break;
    case "cerita":
      if (ceritaWajib(draft) && !draft.cerita.trim()) {
        errors.cerita = "Ceritakan sedikit saja, supaya petugas tahu cara menolongmu.";
      } else {
        errors.cerita = tooLong(draft.cerita, PELAPOR_LIMITS.cerita);
      }
      break;
    case "waktu":
      errors.kapanRinci = tooLong(draft.kapanRinci, PELAPOR_LIMITS.rincian);
      errors.tempatRinci = tooLong(draft.tempatRinci, PELAPOR_LIMITS.rincian);
      break;
    case "masih":
      if (!draft.masihTerjadi) errors.masihTerjadi = PILIH_DULU;
      break;
    case "siapa":
      if (!draft.siapa) errors.siapa = "Pilih salah satu dulu, ya. Kalau tidak tahu, pilih \"Aku tidak tahu\".";
      errors.inisialTerlapor = tooLong(draft.inisialTerlapor, PELAPOR_LIMITS.inisial);
      break;
    case "kamu":
      if (!draft.kamu) errors.kamu = PILIH_DULU;
      break;
    case "korban":
      if (!draft.jenisKelamin) errors.jenisKelamin = "Pilih putra atau putri dulu, ya.";
      errors.inisialKorban = tooLong(draft.inisialKorban, PELAPOR_LIMITS.inisial);
      errors.kelas = tooLong(draft.kelas, PELAPOR_LIMITS.kelas);
      errors.asrama = tooLong(draft.asrama, PELAPOR_LIMITS.asrama);
      break;
    case "nama":
      if (draft.tulisNama === "ya") {
        errors.nama = tooLong(draft.nama, PELAPOR_LIMITS.nama);
        const digits = digitsOf(draft.kontak);
        if (draft.kontak.trim() && (digits < 9 || digits > 15)) {
          errors.kontak = "Nomornya sepertinya belum lengkap. Periksa lagi, atau kosongkan saja.";
        }
      }
      break;
    default:
      break;
  }
  return errors;
}

export function hasErrors(errors: DraftErrors): boolean {
  return Object.values(errors).some(Boolean);
}

/** Layar pertama yang belum lengkap, diperiksa lagi sebelum laporan dikirim. */
export function firstInvalidScreen(draft: ReportDraft): ScreenId | null {
  return SCREENS.find((screen) => hasErrors(validateScreen(screen.id, draft)))?.id ?? null;
}

// ---------- Inisial ----------

/** Sapaan dan gelar yang bukan bagian nama, dibuang sebelum inisial diambil. */
const SAPAAN = new Set([
  "ustadz", "ustaz", "ustadzah", "ustazah", "ust", "ustd", "kak", "kakak", "pak", "bapak", "bu", "ibu", "mas", "mbak",
  "teh", "aa", "bang", "kang", "nyai", "kiai", "kyai", "kh", "gus", "ning", "hj", "h", "dr", "dra", "drs",
]);

/**
 * Inisial dari tulisan pelapor, mis. "ahmad rizki" atau "A R" menjadi "A.R.". Nama lengkap yang terlanjur ditulis
 * tetap disimpan sebagai inisial, sesuai juknis Bab VIII D4. Dua huruf rapat ("AR") dibaca sebagai inisial.
 */
export function toInisial(text: string): string {
  const words = text
    .replace(/[^A-Za-zÀ-ÖØ-öø-ÿ\s.]/g, " ")
    .split(/[\s.]+/)
    .filter(Boolean);
  const named = words.filter((word) => !SAPAAN.has(word.toLowerCase()));
  const parts = named.length > 0 ? named : words;
  if (parts.length === 0) return "";
  const [single] = parts;
  if (parts.length === 1 && single && (single.length <= 2 || (single.length === 3 && single === single.toUpperCase()))) {
    return [...single.toUpperCase()].map((letter) => `${letter}.`).join("");
  }
  return parts
    .slice(0, 4)
    .map((word) => `${word.charAt(0).toUpperCase()}.`)
    .join("");
}

/** Inisial dari nama berikut gelarnya, mis. "Ustadzah Nur Aini, S.Pd.I." menjadi "N.A.". */
export function inisialDariNama(nama: string): string {
  return toInisial(nama.split(",")[0] ?? nama);
}

export const TIDAK_DISEBUT = "Tidak disebut";

// ---------- Jalur laporan ----------

export interface Routing {
  /** Pelapor memilih langsung ke Kankemenag (LP-8) */
  langsung: boolean;
  /** Terlapor pimpinan atau anggota Satgas: Kankemenag otomatis ikut menerima (PRD bagian 8) */
  otomatis: "pimpinan" | "satgas" | null;
  keKankemenag: boolean;
}

export function routingOf(draft: ReportDraft): Routing {
  const otomatis = draft.siapa === "pimpinan" ? "pimpinan" : draft.siapa === "satgas" ? "satgas" : null;
  const langsung = draft.tujuan === "kankemenag";
  return { langsung, otomatis, keKankemenag: langsung || otomatis !== null };
}

export function satgasPilihanOf(draft: ReportDraft) {
  return draft.siapa === "satgas" ? SATGAS_PILIHAN.find((member) => member.id === draft.anggotaSatgas) : undefined;
}

function terlaporOf(draft: ReportDraft): ReportInput["terlapor"] {
  const member = satgasPilihanOf(draft);
  let kedudukan: TerlaporKedudukan = SIAPA_PILIHAN.find((item) => item.id === draft.siapa)?.kedudukan ?? "tidak_diketahui";
  if (draft.siapa === "orang-lain" && draft.orangLain) {
    kedudukan = ORANG_LAIN_PILIHAN.find((item) => item.id === draft.orangLain)?.kedudukan ?? kedudukan;
  }
  if (member?.ketua) kedudukan = "ketua_satgas";
  const inisial = member ? inisialDariNama(member.nama) : toInisial(draft.inisialTerlapor);
  return { inisial: inisial || TIDAK_DISEBUT, kedudukan, personelId: member?.personelId };
}

function labelOf<T extends string>(items: readonly { id: T; label: string }[], id: T | ""): string | undefined {
  return items.find((item) => item.id === id)?.label;
}

function joinDetail(label: string | undefined, detail: string): string | undefined {
  return [label, detail.trim()].filter(Boolean).join(", ") || undefined;
}

export function waktuOf(draft: ReportDraft): string | undefined {
  return joinDetail(labelOf(KAPAN_PILIHAN, draft.kapan), draft.kapanRinci);
}

export function tempatOf(draft: ReportDraft): string | undefined {
  return joinDetail(labelOf(TEMPAT_PILIHAN, draft.tempat), draft.tempatRinci);
}

export function korbanInisialOf(draft: ReportDraft): string {
  if (draft.kamu === "korban") return draft.tulisNama === "ya" ? toInisial(draft.nama) : "";
  return toInisial(draft.inisialKorban);
}

/**
 * Isian menjadi laporan untuk register (LP-2, Lampiran 3). Laporan anonim bila nama tidak ditulis; nama dan nomor yang
 * terlanjur diketik lalu pelapor memilih "Tanpa nama" tidak ikut terkirim.
 */
export function buildReport(draft: ReportDraft, mode: PublicMode) {
  const channel: ChannelId = mode === "tablet" ? "tablet" : "daring";
  const nama = draft.tulisNama === "ya" ? draft.nama.trim() : "";
  const kontak = draft.tulisNama === "ya" ? draft.kontak.trim() : "";
  const routing = routingOf(draft);
  const member = satgasPilihanOf(draft);
  const input: ReportInput = {
    channel,
    receivedBy: CHANNEL_LABEL[channel],
    anonim: !nama,
    pelapor: {
      kedudukan: KAMU_PILIHAN.find((item) => item.id === draft.kamu)?.kedudukan ?? "lainnya",
      nama: nama || undefined,
      kontak: kontak || undefined,
    },
    korban: {
      inisial: korbanInisialOf(draft) || TIDAK_DISEBUT,
      jenisKelamin: draft.jenisKelamin === "P" ? "P" : "L",
      kelas: draft.kelas.trim() || undefined,
      asrama: draft.asrama.trim() || undefined,
    },
    terlapor: terlaporOf(draft),
    bentuk: draft.bentuk.filter((item): item is BentukKekerasanId => item !== "lainnya"),
    uraian: draft.cerita.trim(),
    tempat: tempatOf(draft),
    waktuKejadian: waktuOf(draft),
    masihBerlangsung: draft.masihTerjadi || "tidak_diketahui",
    korbanLain: draft.korbanLain || "tidak_diketahui",
    kebutuhanMendesak: draft.petugas === "P" || draft.petugas === "L" ? [PETUGAS_CATATAN[draft.petugas]] : undefined,
    petugasDiinginkan: draft.petugas === "P" || draft.petugas === "L" ? draft.petugas : undefined,
    langsungKankemenag: routing.langsung,
  };
  return { input, routing, member };
}
