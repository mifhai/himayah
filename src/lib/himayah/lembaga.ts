/**
 * Lembaga yang punya satgas di HIMAYAH. Lembaga adalah data, bukan kode: mendaftarkan ormas atau kementerian baru
 * tidak mengubah aplikasi, karena hak lihatnya mengikuti jenis lembaga (`LembagaKind`) dan undangan per kasus.
 */

export type LembagaKind = "kemenag" | "pppa" | "ormas" | "pemantau";

export const LEMBAGA_KIND_LABEL: Record<LembagaKind, string> = {
  kemenag: "Kementerian Agama",
  pppa: "KemenPPPA dan UPTD PPA",
  ormas: "Organisasi masyarakat",
  pemantau: "Pemantau",
};

/** Andil tiap jenis lembaga dalam kasus, dan yang terlihat olehnya (PRD bagian 3). */
export const LEMBAGA_KIND_ANDIL: Record<LembagaKind, { andil: string; terlihat: string }> = {
  kemenag: {
    andil: "Penanggung jawab setiap kasus: menerima, menugaskan, menjaga tenggat, dan menindak lembaganya.",
    terlihat: "Seluruh isi kasus yang dipegangnya.",
  },
  pppa: {
    andil: "Pendamping korban: layanan psikologis, bantuan hukum, rumah aman, dan laporan ke polisi.",
    terlihat: "Isi kasus dan nama korban yang didampinginya, tanpa nama pelapor.",
  },
  ormas: {
    andil: "Mendekati pengasuh dan yayasan, memulihkan lingkungan, dan membina pesantren sesudah kasus.",
    terlihat: "Ringkasan tanpa nama. Nama korban dibuka penanggung jawab bila perlu.",
  },
  pemantau: {
    andil: "Memantau jumlah kasus dan ketepatan tenggat.",
    terlihat: "Angka saja, tanpa kasus.",
  },
};

/**
 * Perjanjian pemrosesan data dengan Kemenag (UU 27/2022 Pasal 18). Akun lembaga di luar Kemenag baru aktif sesudah
 * perjanjiannya berlaku; Kemenag sendiri tidak memerlukannya.
 */
export type PerjanjianStatus = "berlaku" | "proses" | "tidak-perlu";

export interface Perjanjian {
  status: PerjanjianStatus;
  nomor?: string;
  /** Tanggal terakhir berlaku (YYYY-MM-DD) */
  sampai?: string;
}

export const PERJANJIAN_LABEL: Record<PerjanjianStatus, { label: string; tone: "success" | "warning" | "muted" }> = {
  berlaku: { label: "Berlaku", tone: "success" },
  proses: { label: "Belum ditandatangani", tone: "warning" },
  "tidak-perlu": { label: "Tidak diperlukan", tone: "muted" },
};

export interface Lembaga {
  id: string;
  nama: string;
  /** Nama pendek untuk tabel dan lencana */
  singkat: string;
  kind: LembagaKind;
  /** Mis. "Nasional", "Provinsi Jawa Barat", "Kabupaten Bogor" */
  cakupan: string;
  /** Kode provinsi Kemendagri, untuk menyarankan petugas terdekat */
  provinsiKode?: string;
  kabko?: string;
  perjanjian: Perjanjian;
}

/** Akun lembaga ini boleh dipakai: Kemenag selalu, yang lain sesudah perjanjiannya berlaku. */
export function lembagaAktif(lembaga: Lembaga): boolean {
  return lembaga.kind === "kemenag" || lembaga.perjanjian.status === "berlaku";
}
