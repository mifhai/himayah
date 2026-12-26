/**
 * Isian formulir pelapor, urutan layarnya, pemeriksaannya, dan cara mengubahnya menjadi `LaporanBaru` untuk
 * `kirimLaporan`. Tanpa tampilan, supaya `/lapor` dan `/lapor/tablet` memakai aturan yang sama.
 */
import { formatNumber, lowerFirst } from "@/lib/formatters";
import { pesantrenById, type Pesantren } from "@/lib/himayah/demo/pesantren";
import type { LaporanBaru } from "@/lib/himayah/demo-store";
import type { BentukKekerasanId } from "@/lib/himayah/juknis";
import { BELUM_DISEBUT, TERLAPOR_LABEL, type TerlaporKedudukan, type YaTidakTahu } from "@/lib/himayah/kasus";
import {
  KAMU_PILIHAN,
  KAPAN_PILIHAN,
  ORANG_LAIN_PILIHAN,
  PELAPOR_LIMITS,
  SIAPA_PILIHAN,
  TEMPAT_PILIHAN,
  type BahayaId,
  type KamuId,
  type KapanId,
  type OrangLainId,
  type PetugasPilihanId,
  type SiapaId,
  type TempatId,
} from "@/lib/himayah/pelapor";
import { textLength } from "@/lib/text-limits";
import { teksBentuk } from "@/components/features/kasus/kasus-logic";

export type BentukPilihan = BentukKekerasanId | "lainnya";

export interface ReportDraft {
  bentuk: BentukPilihan[];
  cerita: string;
  kapan: KapanId | "";
  kapanRinci: string;
  tempat: TempatId | "";
  tempatRinci: string;
  masihTerjadi: YaTidakTahu | "";
  bahaya: BahayaId[];
  korbanLain: YaTidakTahu | "";
  siapa: SiapaId | "";
  orangLain: OrangLainId | "";
  inisialTerlapor: string;
  kamu: KamuId | "";
  /** Pesantren atau tempat mengaji yang dipilih dari daftar */
  pesantrenId: string;
  /** Ketikan nama pesantren; dikirim apa adanya bila tidak ada yang dipilih */
  pesantrenNama: string;
  pesantrenKota: string;
  jenisKelamin: "L" | "P" | "";
  namaKorban: string;
  kelas: string;
  asrama: string;
  /** Anonim adalah bawaan */
  tulisNama: "tidak" | "ya";
  nama: string;
  kontak: string;
  petugas: PetugasPilihanId | "";
}

const EMPTY_DRAFT: ReportDraft = {
  bentuk: [],
  cerita: "",
  kapan: "",
  kapanRinci: "",
  tempat: "",
  tempatRinci: "",
  masihTerjadi: "",
  bahaya: [],
  korbanLain: "",
  siapa: "",
  orangLain: "",
  inisialTerlapor: "",
  kamu: "",
  pesantrenId: "",
  pesantrenNama: "",
  pesantrenKota: "",
  jenisKelamin: "",
  namaKorban: "",
  kelas: "",
  asrama: "",
  tulisNama: "tidak",
  nama: "",
  kontak: "",
  petugas: "",
};

/** Isian kosong; pesantrennya sudah terpilih bila pelapor datang dari kode QR. */
export function draftAwal(pesantren: Pesantren | undefined): ReportDraft {
  return pesantren ? { ...EMPTY_DRAFT, pesantrenId: pesantren.id, pesantrenNama: pesantren.nama } : EMPTY_DRAFT;
}

// ---------- Layar dan langkah ----------

export type StepId = "aman" | "kejadian" | "siapa" | "tentang" | "kirim";

export const STEPS: { id: StepId; label: string; shortLabel: string }[] = [
  { id: "aman", label: "Kamu aman", shortLabel: "Aman" },
  { id: "kejadian", label: "Apa yang terjadi", shortLabel: "Cerita" },
  { id: "siapa", label: "Siapa yang melakukannya", shortLabel: "Siapa" },
  { id: "tentang", label: "Tentang kamu", shortLabel: "Kamu" },
  { id: "kirim", label: "Periksa dan kirim", shortLabel: "Kirim" },
];

export type ScreenId = "aman" | "bentuk" | "cerita" | "waktu" | "masih" | "siapa" | "kamu" | "pesantren" | "korban" | "nama" | "periksa";

/** Satu pertanyaan per layar bila memungkinkan; tiap layar milik satu langkah di `STEPS`. */
export const SCREENS: { id: ScreenId; step: StepId }[] = [
  { id: "aman", step: "aman" },
  { id: "bentuk", step: "kejadian" },
  { id: "cerita", step: "kejadian" },
  { id: "waktu", step: "kejadian" },
  { id: "masih", step: "kejadian" },
  { id: "siapa", step: "siapa" },
  { id: "kamu", step: "tentang" },
  { id: "pesantren", step: "tentang" },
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
    case "pesantren":
      if (!draft.pesantrenId && !draft.pesantrenNama.trim()) {
        errors.pesantrenNama = "Tulis namanya dulu, ya, supaya petugas tahu harus menolong ke mana.";
      } else {
        errors.pesantrenNama = tooLong(draft.pesantrenNama, PELAPOR_LIMITS.pesantren);
      }
      errors.pesantrenKota = tooLong(draft.pesantrenKota, PELAPOR_LIMITS.pesantren);
      break;
    case "korban":
      if (!draft.jenisKelamin) errors.jenisKelamin = "Pilih putra atau putri dulu, ya.";
      errors.namaKorban = tooLong(draft.namaKorban, PELAPOR_LIMITS.nama);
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
 * Inisial dari tulisan pelapor, mis. "ahmad rizki" atau "A R" menjadi "A.R.". Nama lengkap terlapor yang terlanjur
 * ditulis tetap disimpan sebagai inisial, sesuai juknis Bab VIII D4. Dua huruf rapat ("AR") dibaca sebagai inisial.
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

// ---------- Isian menjadi laporan ----------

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

/** Nama pesantren yang tampil di ringkasan: dari daftar, atau ketikan pelapor beserta kotanya. */
export function pesantrenOf(draft: ReportDraft): string {
  const dipilih = pesantrenById(draft.pesantrenId);
  if (dipilih) return `${dipilih.nama}, ${dipilih.kabko}`;
  return [draft.pesantrenNama.trim(), draft.pesantrenKota.trim()].filter(Boolean).join(", ");
}

function kedudukanTerlapor(draft: ReportDraft): TerlaporKedudukan {
  const kedudukan = SIAPA_PILIHAN.find((item) => item.id === draft.siapa)?.kedudukan ?? "tidak_diketahui";
  if (draft.siapa !== "orang-lain") return kedudukan;
  return ORANG_LAIN_PILIHAN.find((item) => item.id === draft.orangLain)?.kedudukan ?? kedudukan;
}

/**
 * Ringkasan tanpa nama, satu-satunya bagian laporan yang dibaca satgas lain bila diundang. Disusun hanya dari pilihan
 * pelapor, bukan dari ceritanya, supaya tidak ada nama yang ikut terbawa.
 */
function ringkasanOf(draft: ReportDraft): string {
  const bentuk = draft.bentuk.filter((item): item is BentukKekerasanId => item !== "lainnya");
  const kejadian = bentuk.length ? teksBentuk({ bentuk }) : "Hal yang membuat tidak nyaman atau takut";
  const korban = draft.jenisKelamin === "P" ? "santri putri" : "santri putra";
  const kedudukan = kedudukanTerlapor(draft);
  const pelaku = draft.orangLain === "keluarga" && draft.siapa === "orang-lain" ? "keluarga di rumah" : lowerFirst(TERLAPOR_LABEL[kedudukan]);
  return [
    `${kejadian} terhadap ${korban}`,
    kedudukan === "tidak_diketahui" ? ", pelakunya belum diketahui." : `, diduga oleh ${pelaku}.`,
    draft.masihTerjadi === "ya" ? " Masih terjadi." : "",
  ].join("");
}

/**
 * Isian menjadi laporan (PRD fitur 1). Laporan anonim bila nama tidak ditulis; nama dan nomor yang terlanjur diketik
 * lalu pelapor memilih "Tanpa nama" tidak ikut terkirim.
 */
export function buildReport(draft: ReportDraft): LaporanBaru {
  const nama = draft.tulisNama === "ya" ? draft.nama.trim() : "";
  const kontak = draft.tulisNama === "ya" ? draft.kontak.trim() : "";
  const korban = draft.kamu === "korban" ? nama : draft.namaKorban.trim();
  const pesantrenId = draft.pesantrenId || undefined;
  return {
    sumber: "formulir",
    pesantrenId,
    pesantrenLain: pesantrenId ? undefined : pesantrenOf(draft),
    pelapor: {
      kedudukan: KAMU_PILIHAN.find((item) => item.id === draft.kamu)?.kedudukan ?? "masyarakat",
      anonim: !nama,
      nama: nama || undefined,
      kontak: kontak || undefined,
      petugas: draft.petugas === "P" || draft.petugas === "L" ? draft.petugas : undefined,
    },
    korban: {
      nama: korban || BELUM_DISEBUT,
      jenisKelamin: draft.jenisKelamin === "P" ? "P" : "L",
      kelas: [draft.kelas.trim(), draft.asrama.trim()].filter(Boolean).join(", ") || undefined,
    },
    terlapor: { inisial: toInisial(draft.inisialTerlapor) || BELUM_DISEBUT, kedudukan: kedudukanTerlapor(draft) },
    bentuk: draft.bentuk.filter((item): item is BentukKekerasanId => item !== "lainnya"),
    tanda: {
      luka: draft.bahaya.includes("luka"),
      ancaman: draft.bahaya.includes("ancaman"),
      berlangsung: draft.masihTerjadi || "tidak_diketahui",
      korbanLain: draft.korbanLain || "tidak_diketahui",
    },
    tempat: tempatOf(draft),
    waktu: waktuOf(draft),
    ringkasan: ringkasanOf(draft),
    uraian: draft.cerita.trim(),
  };
}
