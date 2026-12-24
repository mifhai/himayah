/**
 * Lembaga satgas dan akun contoh. Nama lembaganya mengikuti lembaga yang disebut PRD bagian 3, tetapi orang, nomor
 * perjanjian, dan keikutsertaannya rekaan: belum ada perjanjian sungguhan dengan lembaga mana pun.
 */
import { DEMO_NOW_ISO } from "@/lib/himayah/clock";
import { lembagaAktif, type Lembaga } from "@/lib/himayah/lembaga";
import type { Role } from "@/lib/himayah/roles";

export const LEMBAGA: Lembaga[] = [
  { id: "safesantri", nama: "Satgas Safesantri Kementerian Agama", singkat: "Satgas Safesantri", kind: "kemenag", cakupan: "Nasional", perjanjian: { status: "tidak-perlu" } },
  { id: "kanwil-jabar", nama: "Satgas Kanwil Kemenag Jawa Barat", singkat: "Kanwil Jawa Barat", kind: "kemenag", cakupan: "Provinsi Jawa Barat", provinsiKode: "32", perjanjian: { status: "tidak-perlu" } },
  { id: "kanwil-jatim", nama: "Satgas Kanwil Kemenag Jawa Timur", singkat: "Kanwil Jawa Timur", kind: "kemenag", cakupan: "Provinsi Jawa Timur", provinsiKode: "35", perjanjian: { status: "tidak-perlu" } },
  { id: "kankemenag-bogor", nama: "Satgas Kankemenag Kabupaten Bogor", singkat: "Kankemenag Bogor", kind: "kemenag", cakupan: "Kabupaten Bogor", provinsiKode: "32", kabko: "Kabupaten Bogor", perjanjian: { status: "tidak-perlu" } },
  { id: "uptd-bogor", nama: "UPTD PPA Kabupaten Bogor", singkat: "UPTD PPA Bogor", kind: "pppa", cakupan: "Kabupaten Bogor", provinsiKode: "32", kabko: "Kabupaten Bogor", perjanjian: { status: "berlaku", nomor: "PKS-CONTOH/01/2026", sampai: "2028-11-30" } },
  { id: "uptd-tasikmalaya", nama: "UPTD PPA Kabupaten Tasikmalaya", singkat: "UPTD PPA Tasikmalaya", kind: "pppa", cakupan: "Kabupaten Tasikmalaya", provinsiKode: "32", kabko: "Kabupaten Tasikmalaya", perjanjian: { status: "berlaku", nomor: "PKS-CONTOH/01/2026", sampai: "2028-11-30" } },
  { id: "uptd-jatim", nama: "UPTD PPA Provinsi Jawa Timur", singkat: "UPTD PPA Jawa Timur", kind: "pppa", cakupan: "Provinsi Jawa Timur", provinsiKode: "35", perjanjian: { status: "berlaku", nomor: "PKS-CONTOH/01/2026", sampai: "2028-11-30" } },
  { id: "rmi-pbnu", nama: "Satgas RMI PBNU", singkat: "Satgas RMI PBNU", kind: "ormas", cakupan: "Nasional", perjanjian: { status: "berlaku", nomor: "PKS-CONTOH/02/2026", sampai: "2027-11-30" } },
  { id: "satgas-muhammadiyah", nama: "Satgas Pesantren Muhammadiyah", singkat: "Satgas Muhammadiyah", kind: "ormas", cakupan: "Nasional", perjanjian: { status: "proses" } },
  { id: "kemenko-pmk", nama: "Kemenko PMK", singkat: "Kemenko PMK", kind: "pemantau", cakupan: "Nasional", perjanjian: { status: "berlaku", nomor: "PKS-CONTOH/03/2026", sampai: "2027-11-30" } },
];

export interface Akun {
  id: string;
  nama: string;
  jenisKelamin: "L" | "P";
  initials: string;
  lembagaId: string;
  role: Role;
  jabatan: string;
  email: string;
  /** Berlakunya SK penunjukan (YYYY-MM-DD); akun tertutup sesudahnya */
  skSampai: string;
  duaLangkah: boolean;
  nonaktif?: boolean;
}

export const AKUN: Akun[] = [
  { id: "u-arif", nama: "Dr. Arif Setiawan", jenisKelamin: "L", initials: "AS", lembagaId: "safesantri", role: "koordinator", jabatan: "Koordinator satgas", email: "arif@safesantri.example", skSampai: "2027-12-31", duaLangkah: true },
  { id: "u-nadia", nama: "Nadia Rahmawati, M.Psi.", jenisKelamin: "P", initials: "NR", lembagaId: "safesantri", role: "anggota", jabatan: "Petugas piket", email: "nadia@safesantri.example", skSampai: "2027-12-31", duaLangkah: true },
  { id: "u-fauzan", nama: "Fauzan Hakim, S.H.", jenisKelamin: "L", initials: "FH", lembagaId: "safesantri", role: "anggota", jabatan: "Petugas piket", email: "fauzan@safesantri.example", skSampai: "2027-12-31", duaLangkah: true },
  { id: "u-siti", nama: "Dra. Siti Rohmah", jenisKelamin: "P", initials: "SR", lembagaId: "kanwil-jabar", role: "anggota", jabatan: "Bidang pesantren", email: "siti@kanwiljabar.example", skSampai: "2027-12-31", duaLangkah: true },
  { id: "u-bambang", nama: "Drs. Bambang Hermawan", jenisKelamin: "L", initials: "BH", lembagaId: "kanwil-jabar", role: "anggota", jabatan: "Bidang pesantren", email: "bambang@kanwiljabar.example", skSampai: "2027-12-31", duaLangkah: true },
  { id: "u-lilik", nama: "Hj. Lilik Zulaikha, M.Ag.", jenisKelamin: "P", initials: "LZ", lembagaId: "kanwil-jatim", role: "anggota", jabatan: "Bidang pesantren", email: "lilik@kanwiljatim.example", skSampai: "2027-12-31", duaLangkah: true },
  { id: "u-dadang", nama: "H. Dadang Kurnia, S.Ag.", jenisKelamin: "L", initials: "DK", lembagaId: "kankemenag-bogor", role: "anggota", jabatan: "Seksi pesantren", email: "dadang@kemenagbogor.example", skSampai: "2027-12-31", duaLangkah: false },
  { id: "u-ratna", nama: "Ratna Sari, S.Psi.", jenisKelamin: "P", initials: "RS", lembagaId: "uptd-bogor", role: "anggota", jabatan: "Pendamping korban", email: "ratna@uptdppabogor.example", skSampai: "2027-06-30", duaLangkah: true },
  { id: "u-yudi", nama: "Yudi Pramana, S.H.", jenisKelamin: "L", initials: "YP", lembagaId: "uptd-bogor", role: "anggota", jabatan: "Pendamping hukum", email: "yudi@uptdppabogor.example", skSampai: "2027-06-30", duaLangkah: true },
  { id: "u-iis", nama: "Iis Nuraeni, S.Sos.", jenisKelamin: "P", initials: "IN", lembagaId: "uptd-tasikmalaya", role: "anggota", jabatan: "Pendamping korban", email: "iis@uptdppatasik.example", skSampai: "2027-06-30", duaLangkah: true },
  { id: "u-wahyu", nama: "Wahyu Lestari, S.Psi.", jenisKelamin: "P", initials: "WL", lembagaId: "uptd-jatim", role: "anggota", jabatan: "Pendamping korban", email: "wahyu@uptdppajatim.example", skSampai: "2027-06-30", duaLangkah: true },
  { id: "u-luqman", nama: "H. Luqman Hakim", jenisKelamin: "L", initials: "LH", lembagaId: "rmi-pbnu", role: "koordinator", jabatan: "Koordinator satgas", email: "luqman@satgasrmi.example", skSampai: "2027-11-30", duaLangkah: true },
  { id: "u-aisyah", nama: "Aisyah Rahma, M.Pd.", jenisKelamin: "P", initials: "AR", lembagaId: "rmi-pbnu", role: "anggota", jabatan: "Pembina pesantren", email: "aisyah@satgasrmi.example", skSampai: "2027-11-30", duaLangkah: true },
  { id: "u-hendra", nama: "Hendra Wijaya, M.Pd.", jenisKelamin: "L", initials: "HW", lembagaId: "satgas-muhammadiyah", role: "koordinator", jabatan: "Koordinator satgas", email: "hendra@satgasmu.example", skSampai: "2027-12-31", duaLangkah: false },
  { id: "u-wulan", nama: "Wulan Prameswari", jenisKelamin: "P", initials: "WP", lembagaId: "kemenko-pmk", role: "pemantau", jabatan: "Analis perlindungan anak", email: "wulan@kemenkopmk.example", skSampai: "2027-11-30", duaLangkah: true },
  { id: "u-fajar", nama: "Fajar Nugroho", jenisKelamin: "L", initials: "FN", lembagaId: "safesantri", role: "admin", jabatan: "Admin sistem Ditjen Pesantren", email: "fajar@safesantri.example", skSampai: "2027-12-31", duaLangkah: true },
];

export type AkunStatus = "aktif" | "menunggu-perjanjian" | "tanpa-dua-langkah" | "sk-berakhir" | "nonaktif";

export const AKUN_STATUS_LABEL: Record<AkunStatus, { label: string; tone: "success" | "warning" | "muted" | "danger" }> = {
  aktif: { label: "Aktif", tone: "success" },
  "menunggu-perjanjian": { label: "Menunggu perjanjian", tone: "warning" },
  "tanpa-dua-langkah": { label: "Belum verifikasi dua langkah", tone: "warning" },
  "sk-berakhir": { label: "SK berakhir", tone: "danger" },
  nonaktif: { label: "Nonaktif", tone: "muted" },
};

export function statusAkun(akun: Akun, lembaga: Lembaga | undefined): AkunStatus {
  if (akun.nonaktif) return "nonaktif";
  if (!lembaga || !lembagaAktif(lembaga)) return "menunggu-perjanjian";
  if (akun.skSampai < DEMO_NOW_ISO.slice(0, 10)) return "sk-berakhir";
  return akun.duaLangkah ? "aktif" : "tanpa-dua-langkah";
}

/** Akun yang bisa ditunjuk ke sebuah kasus: aktif, dan orangnya memang bekerja di kasus. */
export function bisaDitunjuk(akun: Akun, lembaga: Lembaga | undefined): boolean {
  const status = statusAkun(akun, lembaga);
  return (akun.role === "anggota" || akun.role === "koordinator") && (status === "aktif" || status === "tanpa-dua-langkah");
}

/** Akun contoh yang bisa dipakai masuk, urut seperti jalannya sebuah kasus. */
export const AKUN_DEMO = ["u-arif", "u-siti", "u-ratna", "u-luqman", "u-wulan", "u-fajar"] as const;

export type AkunDemoId = (typeof AKUN_DEMO)[number];

/** Satu kalimat tentang yang bisa dicoba dengan akun ini, untuk pemilih akun di mode prototipe. */
export const AKUN_DEMO_NOTE: Record<AkunDemoId, string> = {
  "u-arif": "Menerima laporan dan menunjuk penanggung jawab.",
  "u-siti": "Penanggung jawab kasus: isi lengkap, mengundang satgas, memutuskan.",
  "u-ratna": "Pendamping korban: menerima rujukan dan mengisi pelindungan.",
  "u-luqman": "Satgas ormas: ringkasan tanpa nama dan tugas yang diberikan.",
  "u-wulan": "Hanya angka.",
  "u-fajar": "Mengelola lembaga dan akun, tanpa bisa membuka kasus.",
};

/**
 * Kata sandi akun contoh di halaman masuk (mode prototipe), dibuat acak. Bukan pengaman: repo ini publik dan
 * pemeriksaannya berjalan di browser, jadi isinya boleh dibagikan ke penguji. Hapus begitu autentikasi HIMAYAH
 * tersedia.
 */
export const DEMO_PASSWORDS: Record<AkunDemoId, string> = {
  "u-arif": "lazuardi-pualam-5885",
  "u-siti": "telaga-mentari-2197",
  "u-ratna": "rinjani-kejora-6609",
  "u-luqman": "lentera-mentari-8934",
  "u-wulan": "angkasa-merpati-9011",
  "u-fajar": "nirwana-kejora-3820",
};
