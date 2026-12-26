/**
 * Model kasus lintas satgas (PRD bagian 3, 4, dan 7): lima tahap dengan tenggatnya, dua jalur, tim lintas lembaga, dan
 * hak lihat per orang. Tanpa komponen dan tanpa penyimpanan. Hitungan waktu memakai jam prototipe (`demoNow`) dan
 * kalender kantor, karena yang bekerja satgas, bukan pesantren.
 */
import { lowerFirst } from "@/lib/formatters";
import { demoNow, formatDueIn, MS } from "@/lib/himayah/clock";
import type { BentukKekerasanId, LayananRujukanId, PelindunganSegeraId } from "@/lib/himayah/juknis";
import { isKoordinatorKemenag, isSatgas, type Viewer } from "@/lib/himayah/roles";
import { addWorkdays, OFFICE_CALENDAR } from "@/lib/himayah/workdays";

/* ------------------------------------------------------------------ */
/* Laporan                                                              */
/* ------------------------------------------------------------------ */

/**
 * Kanal asal laporan. Formulir HIMAYAH (`/lapor`) masuk sendiri; yang lain dicatat petugas. AMAN ikut didaftar supaya
 * laporan yang masih terbuka di sana bisa dipindahkan beserta nomornya selama masa peralihan.
 */
export type SumberId = "formulir" | "telepontren" | "sapa" | "satgas" | "pesantren" | "kunjungan" | "aman";

export const SUMBER_LABEL: Record<SumberId, string> = {
  formulir: "Formulir HIMAYAH",
  telepontren: "Telepontren",
  sapa: "SAPA 129",
  satgas: "Telepon atau pesan ke satgas",
  pesantren: "Satgas PPK pesantren",
  kunjungan: "Kunjungan satgas",
  aman: "Pindahan dari AMAN",
};

export type PelaporKedudukan = "korban" | "teman" | "saksi" | "orang_tua" | "personel" | "masyarakat";

export const PELAPOR_LABEL: Record<PelaporKedudukan, string> = {
  korban: "Korban",
  teman: "Teman korban",
  saksi: "Saksi",
  orang_tua: "Orang tua atau wali",
  personel: "Personel lembaga",
  masyarakat: "Masyarakat",
};

export type TerlaporKedudukan =
  | "pimpinan"
  | "keluarga_pimpinan"
  | "satgas_pesantren"
  | "pengasuh"
  | "pendidik"
  | "tendik"
  | "pihak_ketiga"
  | "pengurus_santri"
  | "santri"
  | "tidak_diketahui";

export const TERLAPOR_LABEL: Record<TerlaporKedudukan, string> = {
  pimpinan: "Pimpinan lembaga",
  keluarga_pimpinan: "Keluarga pimpinan",
  satgas_pesantren: "Anggota Satgas PPK pesantren",
  pengasuh: "Pengasuh asrama (musyrif/musyrifah)",
  pendidik: "Pendidik (ustadz/ustadzah)",
  tendik: "Tenaga kependidikan atau pendukung",
  pihak_ketiga: "Pihak ketiga",
  pengurus_santri: "Pengurus santri atau santri senior",
  santri: "Santri",
  tidak_diketahui: "Belum diketahui",
};

/** Nama atau inisial yang tidak disebut pelapor. */
export const BELUM_DISEBUT = "Belum disebut";

/** Terlapor dalam satu baris, mis. "H.M., pengasuh asrama (musyrif/musyrifah)", atau kedudukannya saja. */
export function teksTerlapor({ inisial, kedudukan }: { inisial: string; kedudukan: TerlaporKedudukan }): string {
  return inisial === BELUM_DISEBUT ? TERLAPOR_LABEL[kedudukan] : `${inisial}, ${lowerFirst(TERLAPOR_LABEL[kedudukan])}`;
}

export type YaTidakTahu = "ya" | "tidak" | "tidak_diketahui";

export const YA_TIDAK_LABEL: Record<YaTidakTahu, string> = {
  ya: "Ya",
  tidak: "Tidak",
  tidak_diketahui: "Belum diketahui",
};

/** Keadaan yang menentukan jalur dan kecepatan tindakan. */
export interface TandaBahaya {
  luka: boolean;
  ancaman: boolean;
  berlangsung: YaTidakTahu;
  korbanLain: YaTidakTahu;
}

/* ------------------------------------------------------------------ */
/* Jalur                                                                */
/* ------------------------------------------------------------------ */

export type Jalur = "berat" | "ringan";

export const JALUR_LABEL: Record<Jalur, string> = { berat: "Jalur berat", ringan: "Jalur ringan" };

export const JALUR_TONE: Record<Jalur, "danger" | "info"> = { berat: "danger", ringan: "info" };

export const JALUR_KETERANGAN: Record<Jalur, string> = {
  berat: "Dikerjakan Satgas Kemenag pusat atau Kanwil bersama UPTD PPA dan polisi. Ormas diundang sesudah korban aman.",
  ringan: "Dikerjakan Satgas PPK pesantren dan diawasi Kankemenag, atau Kankemenag langsung bila tidak ada Satgas PPK. Ormas boleh diundang sejak awal.",
};

/** Terlapor yang memegang kendali di pesantrennya, sehingga pesantren tidak dihubungi lebih dulu. */
const TERLAPOR_BERKUASA: readonly TerlaporKedudukan[] = ["pimpinan", "keluarga_pimpinan", "satgas_pesantren"];

export function terlaporBerkuasa(kedudukan: TerlaporKedudukan): boolean {
  return TERLAPOR_BERKUASA.includes(kedudukan);
}

/** Jalur yang disarankan beserta alasannya (PRD bagian 4). Satu alasan saja sudah cukup untuk jalur berat. */
export function usulJalur(input: Pick<Kasus, "bentuk" | "tanda" | "terlapor">): { jalur: Jalur; alasan: string[] } {
  const alasan: string[] = [];
  if (input.bentuk.includes("seksual")) alasan.push("dugaan kekerasan seksual");
  if (input.tanda.luka) alasan.push("korban luka");
  if (input.tanda.ancaman) alasan.push("ada ancaman");
  if (input.bentuk.includes("pembalasan")) alasan.push("pembalasan terhadap pelapor");
  if (terlaporBerkuasa(input.terlapor.kedudukan)) {
    alasan.push(`terlapornya ${lowerFirst(TERLAPOR_LABEL[input.terlapor.kedudukan])}`);
  }
  return { jalur: alasan.length ? "berat" : "ringan", alasan };
}

/** Kekerasan seksual selalu jalur berat dan tidak boleh diselesaikan damai (UU 12/2022 Pasal 23). */
export function wajibBerat(kasus: Pick<Kasus, "bentuk">): boolean {
  return kasus.bentuk.includes("seksual");
}

/** Dugaan pidana yang wajib dirujuk ke UPTD PPA dan polisi sebelum tahap Nilai selesai. */
export function wajibRujuk(kasus: Pick<Kasus, "bentuk" | "tanda">): boolean {
  return kasus.bentuk.includes("seksual") || kasus.tanda.luka;
}

/* ------------------------------------------------------------------ */
/* Kasus                                                                */
/* ------------------------------------------------------------------ */

export interface Pelindungan {
  /** Saat dikerjakan */
  at?: string;
  catatan?: string;
  /** Alasan butir ini tidak berlaku */
  tidakBerlaku?: string;
}

export type RujukanStatus = "dikirim" | "diterima" | "selesai";

export const RUJUKAN_STATUS_LABEL: Record<RujukanStatus, { label: string; tone: "warning" | "info" | "success" }> = {
  dikirim: { label: "Menunggu diterima", tone: "warning" },
  diterima: { label: "Diterima", tone: "info" },
  selesai: { label: "Selesai", tone: "success" },
};

export interface Rujukan {
  id: string;
  layanan: LayananRujukanId;
  nama: string;
  dikirimAt: string;
  status: RujukanStatus;
  /** Nomor di sistem penerima, mis. nomor Simfoni PPA atau nomor laporan polisi */
  nomor?: string;
  petugas?: string;
}

export interface Tugas {
  id: string;
  teks: string;
  selesaiAt?: string;
  catatan?: string;
}

/** Satgas lain yang diundang ke satu kasus. Lembaganya diundang, lalu koordinatornya menunjuk petugas. */
export interface AnggotaTim {
  id: string;
  lembagaId: string;
  akunId?: string;
  diundangAt: string;
  tugas: Tugas[];
  /** Nama korban dibuka untuk petugas ini oleh penanggung jawab */
  bukaNama?: { at: string; alasan: string };
}

export interface Putusan {
  at: string;
  terlapor: string;
  lembaga: string;
  catatan?: string;
}

export interface Penutupan {
  at: string;
  pemulihan: string;
  pembinaan: string;
}

/** `inti`: hanya penanggung jawab dan pendamping korban. `tim`: juga satgas lain yang diundang. */
export type UntukSiapa = "inti" | "tim";

export interface Catatan {
  id: string;
  at: string;
  /** Id akun, atau nama bila dicatat dari luar HIMAYAH */
  oleh: string;
  teks: string;
  untuk: UntukSiapa;
}

export interface Pesan {
  dari: "pelapor" | "petugas";
  at: string;
  teks: string;
}

export interface Kasus {
  /** Nomor acak, bukan urutan, supaya jumlah dan keberadaan kasus lain tidak terbaca dari nomornya */
  id: string;
  /** Kode untuk pelapor mengecek status dan berkirim pesan di `/lacak` tanpa akun */
  kodeLacak: string;
  /** Pesantren atau satpen di SIMTREN; kosong bila belum terdaftar atau belum dicocokkan petugas */
  pesantrenId?: string;
  /** Nama pesantren dan kotanya dengan kata-kata pelapor, bila tidak ada di daftar */
  pesantrenLain?: string;
  sumber: SumberId;
  /** Nomor laporan di kanal asalnya, mis. nomor tiket AMAN */
  nomorAsal?: string;
  /** Petugas yang mencatatnya; kosong bila pelapor mengisi formulir sendiri */
  dicatat?: { akunId: string; lembagaId: string };
  diterimaAt: string;
  pelapor: {
    kedudukan: PelaporKedudukan;
    anonim: boolean;
    nama?: string;
    kontak?: string;
    /** Jenis kelamin petugas yang diinginkan pelapor untuk menghubunginya */
    petugas?: "L" | "P";
  };
  korban: { nama: string; jenisKelamin: "L" | "P"; usia?: number; kelas?: string };
  terlapor: { inisial: string; kedudukan: TerlaporKedudukan };
  bentuk: BentukKekerasanId[];
  tanda: TandaBahaya;
  tempat?: string;
  waktu?: string;
  /** Ringkasan tanpa nama, untuk daftar dan satgas yang diundang */
  ringkasan: string;
  /** Kata-kata pelapor sendiri; rahasia */
  uraian: string;

  jalur?: Jalur;
  ditugaskanAt?: string;
  penanggungJawab?: string;
  pendamping?: string;
  tim: AnggotaTim[];
  /** Petugas yang menyatakan punya hubungan dengan terlapor atau pesantrennya */
  keluar: { akunId: string; alasan: string; at: string }[];

  pelindungan: Partial<Record<PelindunganSegeraId, Pelindungan>>;
  lindungiSelesaiAt?: string;
  kehendakKorban?: string;
  rujukan: Rujukan[];
  nilai?: { at: string; catatan?: string };
  pemeriksaan?: { selesaiAt?: string; catatan?: string; diperpanjangSampai?: string; alasanPanjang?: string };
  putusan?: Putusan;
  putusanDiperpanjang?: { sampai: string; alasan: string };
  penutupan?: Penutupan;
  /** Laporan ini digabung ke kasus lain dari pesantren yang sama */
  digabungKe?: string;

  kronologi: Catatan[];
  /** Pesan dua arah dengan pelapor lewat kode lacak, supaya laporan anonim tetap bisa ditelusuri */
  pesan: Pesan[];
}

export type StatusKasus = "baru" | "berjalan" | "selesai" | "digabung";

export const STATUS_LABEL: Record<StatusKasus, { label: string; tone: "warning" | "info" | "done" | "muted" }> = {
  baru: { label: "Belum ditugaskan", tone: "warning" },
  berjalan: { label: "Berjalan", tone: "info" },
  selesai: { label: "Selesai", tone: "done" },
  digabung: { label: "Digabung", tone: "muted" },
};

export function statusKasus(kasus: Kasus): StatusKasus {
  if (kasus.digabungKe) return "digabung";
  if (kasus.penutupan) return "selesai";
  return kasus.ditugaskanAt ? "berjalan" : "baru";
}

/* ------------------------------------------------------------------ */
/* Tahap dan tenggat                                                    */
/* ------------------------------------------------------------------ */

export type TahapId = "terima" | "lindungi" | "nilai" | "tangani" | "pulihkan";

export const TAHAP: { id: TahapId; judul: string; singkat: string; batas: string }[] = [
  { id: "terima", judul: "Terima", singkat: "Terima", batas: "Hari yang sama" },
  { id: "lindungi", judul: "Lindungi", singkat: "Lindungi", batas: "1\u00a0×\u00a024\u00a0jam" },
  { id: "nilai", judul: "Nilai", singkat: "Nilai", batas: "3\u00a0×\u00a024\u00a0jam" },
  { id: "tangani", judul: "Tangani", singkat: "Tangani", batas: "14 hari kerja tiap langkah" },
  { id: "pulihkan", judul: "Pulihkan dan Tutup", singkat: "Pulihkan", batas: "Berkelanjutan" },
];

export type TahapState = "selesai" | "berjalan" | "menunggu";

export interface TahapStatus {
  id: TahapId;
  judul: string;
  singkat: string;
  /** Langkah yang sedang dikerjakan di dalam tahap, mis. "Pemeriksaan" */
  langkah: string;
  state: TahapState;
  /** Saat hitungan waktunya mulai, untuk menggambar bagian yang tersisa */
  startAt?: string;
  dueAt?: string;
  doneAt?: string;
  overdue: boolean;
  dueSoon: boolean;
}

const HARI_KERJA = 14;
const SEGERA_JAM = 6;
const SEGERA_HARI = 2;

function plusJam(iso: string, jam: number): string {
  return new Date(Date.parse(iso) + jam * MS.HOUR).toISOString();
}

/** Pukul 23.59 WIB pada hari laporan diterima. */
function akhirHari(iso: string): string {
  const tanggal = new Date(Date.parse(iso) + 7 * MS.HOUR).toISOString().slice(0, 10);
  return new Date(`${tanggal}T23:59:00+07:00`).toISOString();
}

export function batasHariKerja(iso: string, kali = 1): string {
  return addWorkdays(iso, HARI_KERJA * kali, OFFICE_CALENDAR);
}

/** Langkah di dalam tahap Tangani: pemeriksaan dulu, lalu keputusan, masing-masing 14 hari kerja. */
export function langkahTangani(kasus: Kasus): { langkah: "Pemeriksaan" | "Keputusan"; startAt?: string; dueAt?: string; diperpanjang: boolean } {
  if (!kasus.pemeriksaan?.selesaiAt) {
    const diperpanjang = kasus.pemeriksaan?.diperpanjangSampai;
    return { langkah: "Pemeriksaan", startAt: kasus.nilai?.at, dueAt: diperpanjang ?? (kasus.nilai ? batasHariKerja(kasus.nilai.at) : undefined), diperpanjang: !!diperpanjang };
  }
  const diperpanjang = kasus.putusanDiperpanjang?.sampai;
  return { langkah: "Keputusan", startAt: kasus.pemeriksaan.selesaiAt, dueAt: diperpanjang ?? batasHariKerja(kasus.pemeriksaan.selesaiAt), diperpanjang: !!diperpanjang };
}

/** Lima tahap sebuah kasus beserta tenggatnya. Lindungi dan Nilai berjalan bersamaan sejak laporan diterima. */
export function tahapKasus(kasus: Kasus, now: Date = demoNow()): TahapStatus[] {
  const tangani = langkahTangani(kasus);
  const isi: Record<TahapId, { state: TahapState; langkah: string; startAt?: string; dueAt?: string; doneAt?: string; hariKerja?: boolean }> = {
    terima: {
      state: kasus.ditugaskanAt ? "selesai" : "berjalan",
      langkah: "Tunjuk penanggung jawab",
      startAt: kasus.diterimaAt,
      dueAt: akhirHari(kasus.diterimaAt),
      doneAt: kasus.ditugaskanAt,
    },
    lindungi: {
      state: kasus.lindungiSelesaiAt ? "selesai" : "berjalan",
      langkah: "Pelindungan segera",
      startAt: kasus.diterimaAt,
      dueAt: plusJam(kasus.diterimaAt, 24),
      doneAt: kasus.lindungiSelesaiAt,
    },
    nilai: {
      state: kasus.nilai ? "selesai" : kasus.ditugaskanAt ? "berjalan" : "menunggu",
      langkah: "Penilaian",
      startAt: kasus.diterimaAt,
      dueAt: plusJam(kasus.diterimaAt, 72),
      doneAt: kasus.nilai?.at,
    },
    tangani: {
      state: kasus.putusan ? "selesai" : kasus.nilai ? "berjalan" : "menunggu",
      langkah: tangani.langkah,
      startAt: tangani.startAt,
      dueAt: tangani.dueAt,
      doneAt: kasus.putusan?.at,
      hariKerja: true,
    },
    pulihkan: {
      state: kasus.penutupan ? "selesai" : kasus.putusan ? "berjalan" : "menunggu",
      langkah: "Pemulihan dan penutupan",
      doneAt: kasus.penutupan?.at,
    },
  };

  return TAHAP.map(({ id, judul, singkat }) => {
    const item = isi[id];
    const sisa = item.dueAt ? Date.parse(item.dueAt) - now.getTime() : Infinity;
    const terbuka = item.state === "berjalan";
    const overdue = terbuka && sisa < 0;
    const segera = item.hariKerja ? SEGERA_HARI * MS.DAY : SEGERA_JAM * MS.HOUR;
    return {
      id,
      judul,
      singkat,
      langkah: item.langkah,
      state: item.state,
      startAt: item.startAt,
      dueAt: item.dueAt,
      doneAt: item.doneAt,
      overdue,
      dueSoon: terbuka && !overdue && sisa <= segera,
    };
  });
}

/** Tahap terbuka pertama menurut urutan alur. */
export function tahapAktif(tahap: TahapStatus[]): TahapStatus | undefined {
  return tahap.find((item) => item.state === "berjalan");
}

/** Tahap terbuka dengan tenggat paling dekat atau paling lama lewat. */
export function tenggatTerdekat(tahap: TahapStatus[]): TahapStatus | undefined {
  return tahap
    .filter((item) => item.state === "berjalan" && item.dueAt)
    .sort((a, b) => Date.parse(a.dueAt!) - Date.parse(b.dueAt!))[0];
}

/** Bagian waktu sebuah tahap yang masih tersisa, 0 sampai 1. Kosong bila tahapnya tidak berbatas waktu. */
export function bagianTersisa(tahap: TahapStatus, now: Date = demoNow()): number | undefined {
  if (!tahap.startAt || !tahap.dueAt) return undefined;
  const mulai = Date.parse(tahap.startAt);
  const batas = Date.parse(tahap.dueAt);
  return Math.min(Math.max((batas - now.getTime()) / Math.max(batas - mulai, 1), 0), 1);
}

export function teksTenggat(tahap: TahapStatus): string {
  if (tahap.state === "selesai") return "Selesai";
  if (tahap.state === "menunggu") return "Menunggu";
  return tahap.dueAt ? formatDueIn(tahap.dueAt) : "Berjalan";
}

/**
 * Tenggat lewat naik ke koordinator, lalu ke pimpinan satgas sesudah 24 jam (PRD bagian 5, fitur 6). Tahap Terima
 * dikerjakan koordinator sendiri, jadi langsung naik ke pimpinannya.
 */
export function teksEskalasi(tahap: TahapStatus | undefined, now: Date = demoNow()): string | null {
  if (!tahap?.overdue || !tahap.dueAt) return null;
  const kePimpinan = tahap.id === "terima" || now.getTime() - Date.parse(tahap.dueAt) > 24 * MS.HOUR;
  return kePimpinan ? "Sudah naik ke pimpinan satgas" : "Sudah naik ke koordinator";
}

/* ------------------------------------------------------------------ */
/* Hak lihat                                                            */
/* ------------------------------------------------------------------ */

export type PeranKasus = "penanggung-jawab" | "pendamping" | "tim" | "koordinator-lembaga" | "koordinator-kemenag" | "penerima" | "pencatat";

export const PERAN_KASUS_LABEL: Record<PeranKasus, string> = {
  "penanggung-jawab": "Penanggung jawab",
  pendamping: "Pendamping korban",
  tim: "Satgas yang diundang",
  "koordinator-lembaga": "Koordinator lembaga yang diundang",
  "koordinator-kemenag": "Koordinator Satgas Kemenag",
  penerima: "Penerima laporan",
  pencatat: "Pencatat laporan",
};

export interface Akses {
  peran: PeranKasus;
  /** Uraian, pelindungan, rujukan, keputusan, dan catatan inti */
  isi: boolean;
  korban: boolean;
  pelapor: boolean;
  /** Menugaskan, mengundang, menilai, memutuskan, dan menutup */
  kelola: boolean;
  /** Mengisi pelindungan, rujukan, dan catatan */
  kerjakan: boolean;
  /** Ringkasan, tim, dan catatan untuk tim. Pencatat hanya melihat sampai tahap mana */
  ringkas: boolean;
}

const TANPA: Omit<Akses, "peran"> = { isi: false, korban: false, pelapor: false, kelola: false, kerjakan: false, ringkas: false };

/**
 * Hak lihat satu orang pada satu kasus, atau `null` bila kasusnya tidak boleh terbaca sama sekali. Menjadi anggota
 * satgas saja tidak membuka apa pun; yang membuka adalah penunjukan atau undangan (PRD bagian 7, aturan 2).
 */
export function aksesKasus(kasus: Kasus, viewer: Viewer): Akses | null {
  if (!isSatgas(viewer) || kasus.digabungKe) return null;
  if (kasus.keluar.some((item) => item.akunId === viewer.id)) return null;

  if (kasus.penanggungJawab === viewer.id) {
    return { peran: "penanggung-jawab", isi: true, korban: true, pelapor: true, kelola: true, kerjakan: true, ringkas: true };
  }
  if (kasus.pendamping === viewer.id) {
    return { ...TANPA, peran: "pendamping", isi: true, korban: true, pelapor: kasus.pelapor.kedudukan === "korban", kerjakan: true, ringkas: true };
  }
  const diundang = kasus.tim.find((item) => item.akunId === viewer.id);
  if (diundang) return { ...TANPA, peran: "tim", korban: !!diundang.bukaNama, ringkas: true };

  if (isKoordinatorKemenag(viewer)) {
    return kasus.ditugaskanAt
      ? { ...TANPA, peran: "koordinator-kemenag", ringkas: true }
      : { ...TANPA, peran: "penerima", isi: true, korban: true, pelapor: true, ringkas: true };
  }
  if (viewer.role === "koordinator" && kasus.tim.some((item) => item.lembagaId === viewer.lembagaId)) {
    return { ...TANPA, peran: "koordinator-lembaga", ringkas: true };
  }
  if (kasus.dicatat && (kasus.dicatat.akunId === viewer.id || (viewer.role === "koordinator" && kasus.dicatat.lembagaId === viewer.lembagaId))) {
    return { ...TANPA, peran: "pencatat" };
  }
  return null;
}

/** Yang terlihat oleh pemegang hak ini, untuk ditulis di layar supaya batasnya jelas. */
export function teksAkses(akses: Akses): string {
  switch (akses.peran) {
    case "penanggung-jawab":
      return "Anda melihat seluruh isi kasus, termasuk nama korban dan pelapor.";
    case "pendamping":
      return akses.pelapor
        ? "Anda melihat isi kasus dan nama korban, yang juga pelapornya."
        : "Anda melihat isi kasus dan nama korban. Nama pelapor tidak ditampilkan.";
    case "tim":
      return akses.korban
        ? "Anda melihat ringkasan dan nama korban yang dibuka penanggung jawab. Uraian dan nama pelapor tidak ditampilkan."
        : "Anda melihat ringkasan tanpa nama. Minta penanggung jawab bila nama korban diperlukan.";
    case "koordinator-lembaga":
      return "Anda melihat ringkasan tanpa nama, untuk menunjuk petugas dan memantau tugasnya.";
    case "koordinator-kemenag":
      return "Anda melihat ringkasan tanpa nama, untuk menjaga tenggat. Isinya hanya dibuka penanggung jawab dan pendamping korban.";
    case "penerima":
      return "Anda membaca laporan ini untuk menunjuk penanggung jawab. Sesudah ditugaskan, isinya tertutup bagi Anda.";
    case "pencatat":
      return "Lembaga Anda mencatat laporan ini. Anda melihat sampai tahap mana penanganannya, tanpa isinya.";
  }
}

/* ------------------------------------------------------------------ */
/* Yang dilihat pelapor                                                 */
/* ------------------------------------------------------------------ */

/** Status di `/lacak`: bahasa sederhana, tanpa rincian penanganan (juknis Bab V A8). */
export const LANGKAH_PUBLIK = [
  { id: "diterima", label: "Laporan diterima", singkat: "Diterima" },
  { id: "dilindungi", label: "Korban sedang diamankan", singkat: "Diamankan" },
  { id: "ditangani", label: "Sedang ditangani", singkat: "Ditangani" },
  { id: "selesai", label: "Selesai ditangani", singkat: "Selesai" },
] as const;

export type LangkahPublikId = (typeof LANGKAH_PUBLIK)[number]["id"];

export function langkahPublik(kasus: Kasus): LangkahPublikId {
  if (kasus.penutupan) return "selesai";
  if (kasus.lindungiSelesaiAt) return "ditangani";
  return kasus.ditugaskanAt ? "dilindungi" : "diterima";
}

/* ------------------------------------------------------------------ */
/* Nomor kasus dan kode lacak                                           */
/* ------------------------------------------------------------------ */

/** Tanpa 0, O, 1, dan I supaya nomor yang dibacakan lewat telepon tidak tertukar. */
const HURUF_NOMOR = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export function nomorBaru(terpakai: ReadonlySet<string>): string {
  for (;;) {
    let nomor = "K-";
    for (let i = 0; i < 4; i += 1) nomor += HURUF_NOMOR.charAt(Math.floor(Math.random() * HURUF_NOMOR.length));
    if (!terpakai.has(nomor)) return nomor;
  }
}

const KATA_LACAK = ["MELATI", "MAWAR", "ANGGREK", "KENANGA", "CEMPAKA", "KAMBOJA", "TERATAI", "DAHLIA", "SEROJA", "BUGENVIL", "ASOKA", "SAKURA"];

/** Kode lacak tanpa spasi, tanda hubung, dan huruf kecil, supaya "melati 2741" cocok dengan "MELATI-2741". */
export function rapikanKodeLacak(kode: string): string {
  return kode.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

/**
 * Nama bunga dan empat angka, mudah diingat anak yang tidak memegang ponsel. Server wajib membatasi percobaan supaya
 * kodenya tidak bisa ditebak.
 */
export function kodeLacakBaru(terpakai: ReadonlySet<string>): string {
  for (;;) {
    const kata = KATA_LACAK[Math.floor(Math.random() * KATA_LACAK.length)] ?? "MELATI";
    const kode = `${kata}-${Math.floor(1000 + Math.random() * 9000)}`;
    if (!terpakai.has(rapikanKodeLacak(kode))) return kode;
  }
}
