/**
 * Kartu pesantren dan satpen contoh. Di sistem sungguhan isinya dibaca dari SIMTREN dan tidak bisa diubah di HIMAYAH; tidak ada
 * data yang dikirim balik (PRD bagian 7, aturan 6). Nama, nomor, dan angkanya rekaan; kemiripan dengan pesantren
 * sungguhan tidak disengaja.
 */
import { isAbbreviation, withExpansion } from "@/lib/abbreviation";
import type { SafeindeksDimensiId } from "@/lib/himayah/juknis";

/**
 * Jenis lembaga dalam lingkup HIMAYAH (PRD bagian 1): pesantren dan satuan pendidikan (satpen), termasuk MDT dan LPQ
 * yang berdiri sendiri, dengan kelompok yang sama seperti di SIMTREN. Di kode semuanya tetap `Pesantren`, karena
 * kasusnya ditangani dengan cara yang sama.
 */
export type JenisLembaga = "pesantren" | "mdt" | "lpq" | "pdf" | "spm" | "spsa" | "mahad_aly";

export const JENIS_LABEL: Record<JenisLembaga, string> = {
  pesantren: "Pesantren",
  mdt: "MDT",
  lpq: "LPQ",
  pdf: "PDF",
  spm: "SPM",
  spsa: "SPSA",
  mahad_aly: "Ma'had Aly",
};

/** Jenis lembaga dengan kepanjangannya, mis. "Madrasah Diniyah Takmiliyah (MDT)". */
export function jenisLengkap(jenis: JenisLembaga): string {
  const label = JENIS_LABEL[jenis];
  return isAbbreviation(label) ? withExpansion(label) : label;
}

export type Afiliasi = "nu" | "muhammadiyah" | "persis" | "lainnya" | "tidak";

/** Pilihan afiliasi sama dengan isian ormas di profil lembaga SIMTREN. */
export const AFILIASI_LABEL: Record<Afiliasi, string> = {
  nu: "Nahdlatul Ulama (NU)",
  muhammadiyah: "Muhammadiyah",
  persis: "Persatuan Islam (Persis)",
  lainnya: "Lainnya",
  tidak: "Tidak berafiliasi",
};

/** Juknis Pesantren Ramah Anak baru mengatur pesantren, jadi satpen tidak punya penilaian. */
export type PenilaianStatus = "terverifikasi" | "terkirim" | "belum" | "tidak_berlaku";

export const PENILAIAN_LABEL: Record<PenilaianStatus, { label: string; tone: "success" | "info" | "muted" }> = {
  terverifikasi: { label: "Terverifikasi", tone: "success" },
  terkirim: { label: "Menunggu pemeriksaan", tone: "info" },
  belum: { label: "Belum mengisi", tone: "muted" },
  tidak_berlaku: { label: "Hanya untuk pesantren", tone: "muted" },
};

/** Jumlah pernyataan yang dijawab "Sudah" per dimensi, masing-masing dari lima. */
export type NilaiDimensi = Record<SafeindeksDimensiId, number>;

export interface Pesantren {
  id: string;
  jenis: JenisLembaga;
  /** Pesantren induk sebuah satpen; kosong untuk pesantren dan satpen yang berdiri sendiri */
  indukId?: string;
  nama: string;
  /** NSPP pesantren, atau nomor statistik satpen (`nomorLabel`) */
  nspp: string;
  kecamatan: string;
  kabko: string;
  provinsi: string;
  provinsiKode: string;
  afiliasi: Afiliasi;
  santri: { putra: number; putri: number };
  pimpinan: string;
  /** Yayasan pesantren, atau yayasan induknya untuk satpen. Kosong bila berdiri sendiri: SIMTREN hanya mencatat penyelenggara pesantren */
  yayasan?: string;
  /** Telepon lembaganya, bukan yayasannya */
  telepon: string;
  /** Kontak Satgas PPK dari profil lembaga di SIMTREN; satpen memakai satgas pesantren induknya */
  satgasPpk?: { nama: string; telepon: string };
  penilaian: { status: PenilaianStatus; dimensi?: NilaiDimensi };
}

const nilai = (kebijakan: number, sdm: number, prosedur: number, lingkungan: number, partisipasi: number, pemantauan: number): NilaiDimensi => ({
  kebijakan,
  sdm,
  prosedur,
  lingkungan,
  partisipasi,
  pemantauan,
});

const INDUK: Omit<Pesantren, "jenis">[] = [
  { id: "pp-darul-hikmah", nama: "PP Darul Hikmah", nspp: "510032010187", kecamatan: "Cibungbulang", kabko: "Kabupaten Bogor", provinsi: "Jawa Barat", provinsiKode: "32", afiliasi: "nu", santri: { putra: 412, putri: 386 }, pimpinan: "KH. Ahmad Fauzan", yayasan: "Yayasan Darul Hikmah Cibungbulang", telepon: "0251-000-2207", satgasPpk: { nama: "Ustadzah Nur Aini", telepon: "0812-0000-4417" }, penilaian: { status: "terverifikasi", dimensi: nilai(4, 3, 4, 3, 3, 2) } },
  { id: "pp-al-hidayah", nama: "PP Al-Hidayah", nspp: "510032010211", kecamatan: "Cibinong", kabko: "Kabupaten Bogor", provinsi: "Jawa Barat", provinsiKode: "32", afiliasi: "nu", santri: { putra: 416, putri: 384 }, pimpinan: "KH. Ma'mun Zuhri", yayasan: "Yayasan Al-Hidayah Cibinong", telepon: "021-000-3311", satgasPpk: { nama: "Ustadz Ridwan Kamal", telepon: "0812-0000-3311" }, penilaian: { status: "terverifikasi", dimensi: nilai(5, 4, 5, 3, 4, 3) } },
  { id: "pp-miftahul-ulum", nama: "PP Miftahul Ulum", nspp: "510032010298", kecamatan: "Ciampea", kabko: "Kabupaten Bogor", provinsi: "Jawa Barat", provinsiKode: "32", afiliasi: "nu", santri: { putra: 166, putri: 154 }, pimpinan: "KH. Syarif Hidayat", yayasan: "Yayasan Miftahul Ulum Ciampea", telepon: "0251-000-2298", satgasPpk: { nama: "Ustadz Cecep Supriatna", telepon: "0812-0000-2298" }, penilaian: { status: "terkirim", dimensi: nilai(4, 3, 4, 3, 2, 2) } },
  { id: "pp-baitul-quran", nama: "PP Baitul Qur'an", nspp: "510032010402", kecamatan: "Leuwiliang", kabko: "Kabupaten Bogor", provinsi: "Jawa Barat", provinsiKode: "32", afiliasi: "tidak", santri: { putra: 230, putri: 0 }, pimpinan: "Ustadz Yahya Abdurrahman", yayasan: "Yayasan Baitul Qur'an Leuwiliang", telepon: "0251-000-2402", penilaian: { status: "belum" } },
  { id: "pp-daarul-ilmi", nama: "PP Daarul Ilmi", nspp: "510032010133", kecamatan: "Parung", kabko: "Kabupaten Bogor", provinsi: "Jawa Barat", provinsiKode: "32", afiliasi: "tidak", santri: { putra: 510, putri: 470 }, pimpinan: "KH. Hasan Mubarok, Lc.", yayasan: "Yayasan Daarul Ilmi Parung", telepon: "0251-000-2133", satgasPpk: { nama: "Ustadzah Maryam Husna", telepon: "0812-0000-2133" }, penilaian: { status: "terverifikasi", dimensi: nilai(5, 4, 5, 5, 4, 4) } },
  { id: "pp-al-muttaqin", nama: "PP Al-Muttaqin", nspp: "510032060205", kecamatan: "Singaparna", kabko: "Kabupaten Tasikmalaya", provinsi: "Jawa Barat", provinsiKode: "32", afiliasi: "nu", santri: { putra: 213, putri: 197 }, pimpinan: "KH. Endang Saepudin", yayasan: "Yayasan Al-Muttaqin Singaparna", telepon: "0265-000-6205", satgasPpk: { nama: "Ustadz Asep Mulyana", telepon: "0812-0000-6205" }, penilaian: { status: "terkirim", dimensi: nilai(3, 3, 3, 3, 2, 2) } },
  { id: "pp-bustanul-ulum", nama: "PP Bustanul Ulum", nspp: "510032060089", kecamatan: "Cikatomas", kabko: "Kabupaten Tasikmalaya", provinsi: "Jawa Barat", provinsiKode: "32", afiliasi: "nu", santri: { putra: 322, putri: 298 }, pimpinan: "KH. Aceng Zakaria", yayasan: "Yayasan Bustanul Ulum Cikatomas", telepon: "0265-000-6089", satgasPpk: { nama: "Ustadzah Neng Hilda", telepon: "0812-0000-6089" }, penilaian: { status: "terverifikasi", dimensi: nilai(5, 4, 5, 4, 4, 3) } },
  { id: "pp-manbaul-ulum", nama: "PP Manbaul Ulum", nspp: "510032050267", kecamatan: "Kadungora", kabko: "Kabupaten Garut", provinsi: "Jawa Barat", provinsiKode: "32", afiliasi: "persis", santri: { putra: 187, putri: 173 }, pimpinan: "Ustadz Dede Rohimat", yayasan: "Yayasan Manbaul Ulum Kadungora", telepon: "0262-000-5267", satgasPpk: { nama: "Ustadz Iwan Setiawan", telepon: "0812-0000-5267" }, penilaian: { status: "terkirim", dimensi: nilai(4, 3, 3, 3, 2, 2) } },
  { id: "pp-daarut-tarbiyah", nama: "PP Daarut Tarbiyah", nspp: "510032730052", kecamatan: "Cibiru", kabko: "Kota Bandung", provinsi: "Jawa Barat", provinsiKode: "32", afiliasi: "muhammadiyah", santri: { putra: 447, putri: 413 }, pimpinan: "Dr. H. Agus Salim", yayasan: "Yayasan Daarut Tarbiyah Cibiru", telepon: "022-000-7352", satgasPpk: { nama: "Ustadzah Rahmi Fauziah", telepon: "0812-0000-7352" }, penilaian: { status: "terverifikasi", dimensi: nilai(5, 5, 5, 4, 5, 4) } },
  { id: "pp-al-amanah", nama: "PP Al-Amanah", nspp: "510035170143", kecamatan: "Diwek", kabko: "Kabupaten Jombang", provinsi: "Jawa Timur", provinsiKode: "35", afiliasi: "nu", santri: { putra: 359, putri: 331 }, pimpinan: "KH. Abdul Ghofur", yayasan: "Yayasan Al-Amanah Diwek", telepon: "0321-000-1714", satgasPpk: { nama: "Ustadz Mahfud Ali", telepon: "0812-0000-1714" }, penilaian: { status: "terverifikasi", dimensi: nilai(5, 4, 4, 4, 4, 3) } },
  { id: "pp-roudlotul-jannah", nama: "PP Roudlotul Jannah", nspp: "510035140061", kecamatan: "Bangil", kabko: "Kabupaten Pasuruan", provinsi: "Jawa Timur", provinsiKode: "35", afiliasi: "nu", santri: { putra: 489, putri: 451 }, pimpinan: "KH. Nur Kholis", yayasan: "Yayasan Roudlotul Jannah Bangil", telepon: "0343-000-1461", satgasPpk: { nama: "Ustadzah Umi Kulsum", telepon: "0812-0000-1461" }, penilaian: { status: "terverifikasi", dimensi: nilai(5, 4, 5, 4, 5, 3) } },
  { id: "pp-al-hasaniyah", nama: "PP Al-Hasaniyah", nspp: "510035140188", kecamatan: "Pandaan", kabko: "Kabupaten Pasuruan", provinsi: "Jawa Timur", provinsiKode: "35", afiliasi: "nu", santri: { putra: 182, putri: 168 }, pimpinan: "KH. Imam Syafi'i", yayasan: "Yayasan Al-Hasaniyah Pandaan", telepon: "0343-000-1488", satgasPpk: { nama: "Ustadz Khoirul Anam", telepon: "0812-0000-1488" }, penilaian: { status: "terkirim", dimensi: nilai(4, 3, 4, 3, 3, 3) } },
  { id: "pp-al-falah-grabag", nama: "PP Al-Falah", nspp: "510033080094", kecamatan: "Grabag", kabko: "Kabupaten Magelang", provinsi: "Jawa Tengah", provinsiKode: "33", afiliasi: "nu", santri: { putra: 317, putri: 293 }, pimpinan: "KH. Chudlori Anwar", yayasan: "Yayasan Al-Falah Grabag", telepon: "0293-000-0894", satgasPpk: { nama: "Ustadzah Siti Aminah", telepon: "0812-0000-0894" }, penilaian: { status: "terverifikasi", dimensi: nilai(5, 4, 5, 4, 4, 3) } },
  { id: "pp-nurul-hidayah", nama: "PP Nurul Hidayah", nspp: "510036010127", kecamatan: "Menes", kabko: "Kabupaten Pandeglang", provinsi: "Banten", provinsiKode: "36", afiliasi: "lainnya", santri: { putra: 244, putri: 226 }, pimpinan: "KH. Uci Sanusi", yayasan: "Yayasan Nurul Hidayah Menes", telepon: "0253-000-0127", satgasPpk: { nama: "Ustadz Badru Zaman", telepon: "0812-0000-0127" }, penilaian: { status: "terkirim", dimensi: nilai(4, 3, 4, 3, 3, 2) } },
  { id: "pp-al-ishlah", nama: "PP Al-Ishlah", nspp: "510052020088", kecamatan: "Praya", kabko: "Kabupaten Lombok Tengah", provinsi: "Nusa Tenggara Barat", provinsiKode: "52", afiliasi: "tidak", santri: { putra: 302, putri: 278 }, pimpinan: "TGH. Ahmad Tarmizi", yayasan: "Yayasan Al-Ishlah Praya", telepon: "0370-000-2088", satgasPpk: { nama: "Ustadzah Baiq Nurhayati", telepon: "0812-0000-2088" }, penilaian: { status: "terverifikasi", dimensi: nilai(5, 4, 4, 4, 3, 3) } },
  { id: "dayah-bustanul-huda", nama: "Dayah Bustanul Huda", nspp: "510011060074", kecamatan: "Darul Imarah", kabko: "Kabupaten Aceh Besar", provinsi: "Aceh", provinsiKode: "11", afiliasi: "tidak", santri: { putra: 250, putri: 230 }, pimpinan: "Tgk. H. Mukhtar Luthfi", yayasan: "Yayasan Bustanul Huda Aceh Besar", telepon: "0651-000-0674", satgasPpk: { nama: "Tgk. Zulfikar", telepon: "0812-0000-0674" }, penilaian: { status: "terkirim", dimensi: nilai(4, 3, 4, 3, 3, 2) } },
];

/** Satpen di bawah pesantren. Alamat, yayasan, afiliasi, dan Satgas PPK-nya mengikuti pesantren induknya. */
const SATPEN: (Pick<Pesantren, "id" | "jenis" | "nama" | "nspp" | "santri" | "pimpinan" | "telepon"> & { indukId: string })[] = [
  { id: "mdt-darul-hikmah", indukId: "pp-darul-hikmah", jenis: "mdt", nama: "MDT Darul Hikmah", nspp: "311232010071", santri: { putra: 84, putri: 91 }, pimpinan: "Ustadz Faris Maulana", telepon: "0251-000-2071" },
  { id: "tpq-darul-hikmah", indukId: "pp-darul-hikmah", jenis: "lpq", nama: "TPQ Darul Hikmah", nspp: "411232010112", santri: { putra: 46, putri: 52 }, pimpinan: "Ustadzah Laila Rahma", telepon: "0251-000-2112" },
  { id: "mahad-aly-daarul-ilmi", indukId: "pp-daarul-ilmi", jenis: "mahad_aly", nama: "Ma'had Aly Daarul Ilmi", nspp: "000032010009", santri: { putra: 58, putri: 41 }, pimpinan: "Dr. KH. Luthfi Hanan", telepon: "0251-000-2009" },
  { id: "spsa-bustanul-ulum", indukId: "pp-bustanul-ulum", jenis: "spsa", nama: "SPSA Wustha Bustanul Ulum", nspp: "000032060034", santri: { putra: 72, putri: 68 }, pimpinan: "Ustadz Yusuf Hanafi", telepon: "0265-000-6034" },
  { id: "spm-daarut-tarbiyah", indukId: "pp-daarut-tarbiyah", jenis: "spm", nama: "SPM Ulya Daarut Tarbiyah", nspp: "000032730021", santri: { putra: 133, putri: 127 }, pimpinan: "Ustadz Ilham Akbar", telepon: "022-000-7321" },
  { id: "pdf-roudlotul-jannah", indukId: "pp-roudlotul-jannah", jenis: "pdf", nama: "PDF Ulya Roudlotul Jannah", nspp: "000035140017", santri: { putra: 96, putri: 88 }, pimpinan: "KH. Zainal Musthofa", telepon: "0343-000-1417" },
];

/** Satpen yang berdiri sendiri, seperti sebagian besar MDT dan LPQ. Tidak punya Satgas PPK dan yayasan; Kankemenag yang turun langsung. */
const BERDIRI_SENDIRI: Pesantren[] = [
  { id: "mdt-taman-payung", jenis: "mdt", nama: "MDT Taman Payung", nspp: "311232050148", kecamatan: "Kadungora", kabko: "Kabupaten Garut", provinsi: "Jawa Barat", provinsiKode: "32", afiliasi: "tidak", santri: { putra: 37, putri: 44 }, pimpinan: "Ustadz Hilman Fauzi", telepon: "0262-000-5148", penilaian: { status: "tidak_berlaku" } },
  { id: "tpq-payung-teduh", jenis: "lpq", nama: "TPQ Payung Teduh", nspp: "411232730206", kecamatan: "Cibiru", kabko: "Kota Bandung", provinsi: "Jawa Barat", provinsiKode: "32", afiliasi: "tidak", santri: { putra: 28, putri: 33 }, pimpinan: "Ustadzah Rina Marlina", telepon: "022-000-7206", penilaian: { status: "tidak_berlaku" } },
];

/** Tiap pesantren diikuti satpen di bawahnya, lalu satpen yang berdiri sendiri. */
export const PESANTREN: Pesantren[] = [
  ...INDUK.flatMap((induk): Pesantren[] => [
    { ...induk, jenis: "pesantren" },
    ...SATPEN.filter((item) => item.indukId === induk.id).map((item): Pesantren => ({ ...induk, ...item, penilaian: { status: "tidak_berlaku" } })),
  ]),
  ...BERDIRI_SENDIRI,
];

/** Saat data ini terakhir dibaca dari SIMTREN. */
export const SIMTREN_DIBACA = "2026-12-09T02:00:00+07:00";

export function pesantrenById(id: string): Pesantren | undefined {
  return PESANTREN.find((item) => item.id === id);
}

export function isSatpen(pesantren: Pesantren): boolean {
  return pesantren.jenis !== "pesantren";
}

/** NSPP adalah nomor pesantren; nomor satpen ditulis "No. Statistik", sama dengan di SIMTREN. */
export function nomorLabel(pesantren: Pesantren): "NSPP" | "No. Statistik" {
  return isSatpen(pesantren) ? "No. Statistik" : "NSPP";
}

/** Pesantren induk sebuah satpen, bila ada. */
export function indukOf(pesantren: Pesantren): Pesantren | undefined {
  return pesantren.indukId ? pesantrenById(pesantren.indukId) : undefined;
}

/** Kedudukan sebuah satpen, mis. "Di bawah PP Darul Hikmah"; kosong untuk pesantren. */
export function teksInduk(pesantren: Pesantren): string {
  if (!isSatpen(pesantren)) return "";
  const induk = indukOf(pesantren);
  return induk ? `Di bawah ${induk.nama}` : "Berdiri sendiri, tanpa pesantren induk";
}

/**
 * Yang dihubungi bila pimpinan atau satgas lembaganya terlapor (PRD bagian 4): yayasan, atau Kankemenag bila tidak ada
 * yayasan. Keduanya disebut bila lembaganya belum dicocokkan.
 */
export function pihakDiAtasPimpinan(pesantren?: Pesantren): string {
  if (!pesantren) return "yayasan, atau Kankemenag bila tidak ada yayasan";
  return pesantren.yayasan ? "yayasan" : `Kankemenag ${pesantren.kabko}`;
}

/** Nama dan tempat untuk daftar pilihan. Kecamatannya ikut ditulis karena banyak MDT dan LPQ bernama sama. */
export function namaDanTempat(pesantren: Pesantren): string {
  return `${pesantren.nama}, ${pesantren.kecamatan}, ${pesantren.kabko}`;
}

/** Satpen di bawah sebuah pesantren. */
export function satpenOf(id: string): Pesantren[] {
  return PESANTREN.filter((item) => item.indukId === id);
}

/**
 * Pesantren yang sama, atau satpen dalam satu pesantren induk. Santri, pengajar, dan yayasannya bisa sama, jadi satu
 * peristiwa bisa dilaporkan dengan nama lembaga yang berbeda.
 */
export function sekeluarga(a: string, b: string): boolean {
  const keluarga = (id: string) => pesantrenById(id)?.indukId ?? id;
  return keluarga(a) === keluarga(b);
}

export function jumlahSantri(pesantren: Pesantren): number {
  return pesantren.santri.putra + pesantren.santri.putri;
}

/** Pernyataan yang sudah terpenuhi dari 30, atau `null` bila penilaiannya belum diisi. */
export function terpenuhi(pesantren: Pesantren): number | null {
  const dimensi = pesantren.penilaian.dimensi;
  return dimensi ? Object.values(dimensi).reduce((sum, value) => sum + value, 0) : null;
}
