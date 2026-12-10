/**
 * Personel, Satgas, dan akun contoh Pondok Pesantren Darul Hikmah. Nama-nama ini rekaan.
 */
import type { KelompokPelatihanId } from "@/lib/himayah/juknis";
import type { Role } from "@/lib/himayah/roles";

export type PersonelKategori = "pimpinan" | "pendidik" | "pengasuh" | "tendik" | "pendukung" | "pihak_ketiga";

export const PERSONEL_KATEGORI_LABEL: Record<PersonelKategori, string> = {
  pimpinan: "Pimpinan dan pengasuh pesantren",
  pendidik: "Pendidik",
  pengasuh: "Pengasuh asrama",
  tendik: "Tenaga kependidikan",
  pendukung: "Tenaga pendukung",
  pihak_ketiga: "Pihak ketiga",
};

export type RekrutmenStatus = "lengkap" | "berjalan" | "personel-lama";

export interface Personel {
  id: string;
  nama: string;
  jenisKelamin: "L" | "P";
  jabatan: string;
  kategori: PersonelKategori;
  unit?: string;
  mulaiBertugas: string;
  kodeEtik: { status: "ditandatangani" | "belum"; tanggal?: string; cara?: "digital" | "kertas" };
  /** Pelatihan safeguarding terakhir yang diikuti */
  pelatihanTerakhir?: string;
  kelompokPelatihan: KelompokPelatihanId[];
  /** Rekrutmen aman (GD-7): personel lama belum melalui sepuluh langkah */
  rekrutmen: { status: RekrutmenStatus; langkahSelesai: number };
  skckBerlakuSampai?: string;
  /** Sedang menjadi terlapor pada kasus yang belum selesai; tidak boleh menjadi anggota Satgas */
  dalamPemeriksaan?: boolean;
  /** Dinonaktifkan sementara dari tugas yang berhubungan dengan santri */
  nonaktif?: boolean;
}

export const PERSONEL: Personel[] = [
  { id: "p-01", nama: "KH. Ahmad Fauzan", jenisKelamin: "L", jabatan: "Pimpinan pesantren", kategori: "pimpinan", mulaiBertugas: "2004-07-01", kodeEtik: { status: "ditandatangani", tanggal: "2026-11-18", cara: "digital" }, pelatihanTerakhir: "2026-11-28", kelompokPelatihan: ["personel"], rekrutmen: { status: "personel-lama", langkahSelesai: 0 }, dalamPemeriksaan: true },
  { id: "p-02", nama: "Nyai Hj. Siti Maryam", jenisKelamin: "P", jabatan: "Pengasuh pesantren putri", kategori: "pimpinan", mulaiBertugas: "2004-07-01", kodeEtik: { status: "ditandatangani", tanggal: "2026-11-18", cara: "digital" }, pelatihanTerakhir: "2026-11-28", kelompokPelatihan: ["personel", "satgas"], rekrutmen: { status: "personel-lama", langkahSelesai: 0 } },
  { id: "p-03", nama: "Ustadzah Nur Aini, S.Pd.I.", jenisKelamin: "P", jabatan: "Ustadzah fikih", kategori: "pendidik", unit: "Madrasah Diniyah", mulaiBertugas: "2015-07-13", kodeEtik: { status: "ditandatangani", tanggal: "2026-11-17", cara: "digital" }, pelatihanTerakhir: "2026-11-28", kelompokPelatihan: ["personel", "satgas"], rekrutmen: { status: "personel-lama", langkahSelesai: 0 }, skckBerlakuSampai: "2027-03-10" },
  { id: "p-04", nama: "Ustadz Abdul Karim, Lc.", jenisKelamin: "L", jabatan: "Kepala Madrasah Diniyah", kategori: "pendidik", unit: "Madrasah Diniyah", mulaiBertugas: "2009-07-01", kodeEtik: { status: "ditandatangani", tanggal: "2026-11-17", cara: "digital" }, pelatihanTerakhir: "2025-12-06", kelompokPelatihan: ["personel"], rekrutmen: { status: "personel-lama", langkahSelesai: 0 } },
  { id: "p-05", nama: "Ustadz Hasan Basri", jenisKelamin: "L", jabatan: "Ustadz nahwu dan saraf", kategori: "pendidik", unit: "Madrasah Diniyah", mulaiBertugas: "2017-07-10", kodeEtik: { status: "ditandatangani", tanggal: "2026-11-17", cara: "digital" }, pelatihanTerakhir: "2026-11-28", kelompokPelatihan: ["personel", "satgas"], rekrutmen: { status: "personel-lama", langkahSelesai: 0 }, skckBerlakuSampai: "2026-12-20" },
  { id: "p-06", nama: "Ustadz Yusuf Maulana", jenisKelamin: "L", jabatan: "Musyrif asrama putra", kategori: "pengasuh", unit: "Asrama Al-Fatih", mulaiBertugas: "2021-07-12", kodeEtik: { status: "ditandatangani", tanggal: "2026-11-19", cara: "digital" }, pelatihanTerakhir: "2026-06-20", kelompokPelatihan: ["personel", "pengasuh"], rekrutmen: { status: "personel-lama", langkahSelesai: 0 } },
  { id: "p-07", nama: "Dewi Lestari, S.Psi.", jenisKelamin: "P", jabatan: "Guru bimbingan konseling", kategori: "tendik", unit: "Layanan BK", mulaiBertugas: "2020-01-06", kodeEtik: { status: "ditandatangani", tanggal: "2026-11-17", cara: "digital" }, pelatihanTerakhir: "2026-11-28", kelompokPelatihan: ["personel", "satgas"], rekrutmen: { status: "personel-lama", langkahSelesai: 0 } },
  { id: "p-08", nama: "Ustadzah Khadijah", jenisKelamin: "P", jabatan: "Musyrifah asrama putri", kategori: "pengasuh", unit: "Asrama Az-Zahra", mulaiBertugas: "2019-07-15", kodeEtik: { status: "ditandatangani", tanggal: "2026-11-19", cara: "digital" }, pelatihanTerakhir: "2026-06-20", kelompokPelatihan: ["personel", "pengasuh"], rekrutmen: { status: "personel-lama", langkahSelesai: 0 } },
  { id: "p-09", nama: "Ustadz Fadli Rahman", jenisKelamin: "L", jabatan: "Musyrif asrama putra", kategori: "pengasuh", unit: "Asrama Al-Fatih", mulaiBertugas: "2022-07-11", kodeEtik: { status: "ditandatangani", tanggal: "2026-11-19", cara: "digital" }, pelatihanTerakhir: "2025-12-06", kelompokPelatihan: ["personel", "pengasuh"], rekrutmen: { status: "personel-lama", langkahSelesai: 0 }, dalamPemeriksaan: true, nonaktif: true },
  { id: "p-10", nama: "Ustadz Imam Syafii", jenisKelamin: "L", jabatan: "Ustadz tahfiz", kategori: "pendidik", unit: "Tahfiz", mulaiBertugas: "2018-07-09", kodeEtik: { status: "ditandatangani", tanggal: "2026-11-20", cara: "kertas" }, pelatihanTerakhir: "2025-12-06", kelompokPelatihan: ["personel"], rekrutmen: { status: "personel-lama", langkahSelesai: 0 }, dalamPemeriksaan: true },
  { id: "p-11", nama: "Ustadz Zainal Arifin", jenisKelamin: "L", jabatan: "Ustadz bahasa Arab", kategori: "pendidik", unit: "SMP", mulaiBertugas: "2016-07-11", kodeEtik: { status: "ditandatangani", tanggal: "2026-11-20", cara: "kertas" }, kelompokPelatihan: ["personel"], rekrutmen: { status: "personel-lama", langkahSelesai: 0 }, dalamPemeriksaan: true, nonaktif: true },
  { id: "p-12", nama: "Ahmad Ridwan", jenisKelamin: "L", jabatan: "Staf tata usaha", kategori: "tendik", unit: "Tata usaha", mulaiBertugas: "2019-02-04", kodeEtik: { status: "ditandatangani", tanggal: "2026-11-17", cara: "digital" }, pelatihanTerakhir: "2026-11-28", kelompokPelatihan: ["personel", "satgas"], rekrutmen: { status: "personel-lama", langkahSelesai: 0 } },
  { id: "p-13", nama: "Rina Marlina", jenisKelamin: "P", jabatan: "Operator pesantren", kategori: "tendik", unit: "Tata usaha", mulaiBertugas: "2021-03-01", kodeEtik: { status: "ditandatangani", tanggal: "2026-11-17", cara: "digital" }, pelatihanTerakhir: "2026-06-20", kelompokPelatihan: ["personel"], rekrutmen: { status: "personel-lama", langkahSelesai: 0 } },
  { id: "p-14", nama: "Ustadzah Aisyah Putri", jenisKelamin: "P", jabatan: "Ustadzah akidah akhlak", kategori: "pendidik", unit: "MA", mulaiBertugas: "2020-07-13", kodeEtik: { status: "ditandatangani", tanggal: "2026-11-18", cara: "digital" }, pelatihanTerakhir: "2026-06-20", kelompokPelatihan: ["personel"], rekrutmen: { status: "personel-lama", langkahSelesai: 0 } },
  { id: "p-15", nama: "Ustadzah Hafsah", jenisKelamin: "P", jabatan: "Musyrifah asrama putri", kategori: "pengasuh", unit: "Asrama Khadijah", mulaiBertugas: "2023-07-10", kodeEtik: { status: "ditandatangani", tanggal: "2026-11-19", cara: "digital" }, pelatihanTerakhir: "2026-06-20", kelompokPelatihan: ["personel", "pengasuh"], rekrutmen: { status: "personel-lama", langkahSelesai: 0 } },
  { id: "p-16", nama: "Ustadz Rizki Pratama", jenisKelamin: "L", jabatan: "Ustadz bahasa Inggris (masa percobaan)", kategori: "pendidik", unit: "SMP", mulaiBertugas: "2026-12-01", kodeEtik: { status: "belum" }, kelompokPelatihan: ["personel"], rekrutmen: { status: "berjalan", langkahSelesai: 7 } },
  { id: "p-17", nama: "Sumarni", jenisKelamin: "P", jabatan: "Juru masak", kategori: "pendukung", unit: "Dapur", mulaiBertugas: "2014-01-06", kodeEtik: { status: "ditandatangani", tanggal: "2026-11-21", cara: "kertas" }, kelompokPelatihan: ["personel"], rekrutmen: { status: "personel-lama", langkahSelesai: 0 } },
  { id: "p-18", nama: "Darto", jenisKelamin: "L", jabatan: "Petugas keamanan", kategori: "pendukung", unit: "Keamanan", mulaiBertugas: "2012-05-02", kodeEtik: { status: "belum" }, kelompokPelatihan: ["personel"], rekrutmen: { status: "personel-lama", langkahSelesai: 0 } },
  { id: "p-19", nama: "Slamet Riyadi", jenisKelamin: "L", jabatan: "Petugas kebersihan", kategori: "pendukung", unit: "Kebersihan", mulaiBertugas: "2017-08-14", kodeEtik: { status: "belum" }, kelompokPelatihan: ["personel"], rekrutmen: { status: "personel-lama", langkahSelesai: 0 } },
  { id: "p-20", nama: "Udin Saprudin", jenisKelamin: "L", jabatan: "Pengemudi", kategori: "pendukung", unit: "Transportasi", mulaiBertugas: "2018-03-12", kodeEtik: { status: "belum" }, kelompokPelatihan: ["personel"], rekrutmen: { status: "personel-lama", langkahSelesai: 0 } },
  { id: "p-21", nama: "Ningsih, Amd.Kep.", jenisKelamin: "P", jabatan: "Perawat klinik", kategori: "tendik", unit: "Klinik", mulaiBertugas: "2022-01-10", kodeEtik: { status: "ditandatangani", tanggal: "2026-11-18", cara: "digital" }, pelatihanTerakhir: "2026-06-20", kelompokPelatihan: ["personel"], rekrutmen: { status: "personel-lama", langkahSelesai: 0 } },
  { id: "p-22", nama: "Rohayati (Kantin CV Berkah)", jenisKelamin: "P", jabatan: "Pengelola kantin", kategori: "pihak_ketiga", unit: "Kantin", mulaiBertugas: "2023-01-02", kodeEtik: { status: "belum" }, kelompokPelatihan: ["personel"], rekrutmen: { status: "personel-lama", langkahSelesai: 0 } },
  { id: "p-23", nama: "Ustadz Hamdan", jenisKelamin: "L", jabatan: "Pengajar tamu tahfiz", kategori: "pihak_ketiga", unit: "Tahfiz", mulaiBertugas: "2026-09-01", kodeEtik: { status: "belum" }, kelompokPelatihan: ["personel"], rekrutmen: { status: "personel-lama", langkahSelesai: 0 }, dalamPemeriksaan: true, nonaktif: true },
  { id: "p-24", nama: "Joko Susilo", jenisKelamin: "L", jabatan: "Teknisi listrik (kontrak)", kategori: "pihak_ketiga", unit: "Sarana", mulaiBertugas: "2025-02-03", kodeEtik: { status: "belum" }, kelompokPelatihan: ["personel"], rekrutmen: { status: "personel-lama", langkahSelesai: 0 } },
  { id: "p-25", nama: "Ustadzah Laila Fitriani", jenisKelamin: "P", jabatan: "Ustadzah bahasa Indonesia", kategori: "pendidik", unit: "MA", mulaiBertugas: "2021-07-12", kodeEtik: { status: "ditandatangani", tanggal: "2026-11-18", cara: "digital" }, pelatihanTerakhir: "2025-12-06", kelompokPelatihan: ["personel"], rekrutmen: { status: "personel-lama", langkahSelesai: 0 } },
  { id: "p-26", nama: "Ustadz Mahfud", jenisKelamin: "L", jabatan: "Musyrif asrama putra", kategori: "pengasuh", unit: "Asrama Al-Ikhlas", mulaiBertugas: "2020-07-13", kodeEtik: { status: "ditandatangani", tanggal: "2026-11-19", cara: "digital" }, pelatihanTerakhir: "2026-06-20", kelompokPelatihan: ["personel", "pengasuh"], rekrutmen: { status: "personel-lama", langkahSelesai: 0 } },
];

export function personelById(id: string): Personel | undefined {
  return PERSONEL.find((person) => person.id === id);
}

export type SatgasUnsur = "pimpinan" | "pendidik" | "tendik" | "santri" | "mitra";

export const SATGAS_UNSUR_LABEL: Record<SatgasUnsur, string> = {
  pimpinan: "Unsur pimpinan",
  pendidik: "Pendidik",
  tendik: "Tenaga kependidikan",
  santri: "Perwakilan santri",
  mitra: "Mitra berkompetensi",
};

export interface SatgasMember {
  id: string;
  personelId?: string;
  nama: string;
  jenisKelamin: "L" | "P";
  unsur: SatgasUnsur;
  jabatan: "ketua" | "sekretaris" | "anggota";
  /** Latar BK, psikologi, kesehatan, atau hukum (Bab V D1d) */
  kompetensi?: string;
  /** Petugas penerima laporan yang dipasang di papan informasi (LP-1) */
  penerimaLaporan?: boolean;
  /**
   * Boleh membuka isi kasus. Perwakilan santri bekerja di pencegahan (sosialisasi, pemetaan titik rawan)
   * dan tidak membuka kasus (rekomendasi tinjauan PRD: santri masih anak dan bisa sebaya korban atau terlapor).
   */
  aksesKasus: boolean;
  pelatihanPPK?: string;
  /** Hubungan keluarga dengan personel lain, untuk deteksi konflik kepentingan */
  keluargaDari?: string;
}

export const SATGAS = {
  skNomor: "012/SK/PP-DH/XI/2026",
  skTanggal: "2026-11-20",
  tembusanKankemenag: "2026-11-21",
  anggota: [
    { id: "s-01", personelId: "p-03", nama: "Ustadzah Nur Aini, S.Pd.I.", jenisKelamin: "P", unsur: "pendidik", jabatan: "ketua", penerimaLaporan: true, aksesKasus: true, pelatihanPPK: "2026-11-28" },
    { id: "s-02", personelId: "p-05", nama: "Ustadz Hasan Basri", jenisKelamin: "L", unsur: "pendidik", jabatan: "anggota", penerimaLaporan: true, aksesKasus: true, pelatihanPPK: "2026-11-28" },
    { id: "s-03", personelId: "p-02", nama: "Nyai Hj. Siti Maryam", jenisKelamin: "P", unsur: "pimpinan", jabatan: "anggota", aksesKasus: true, pelatihanPPK: "2026-11-28", keluargaDari: "p-01" },
    { id: "s-04", personelId: "p-07", nama: "Dewi Lestari, S.Psi.", jenisKelamin: "P", unsur: "tendik", jabatan: "anggota", kompetensi: "Psikologi", aksesKasus: true, pelatihanPPK: "2026-11-28" },
    { id: "s-05", personelId: "p-12", nama: "Ahmad Ridwan", jenisKelamin: "L", unsur: "tendik", jabatan: "sekretaris", aksesKasus: true, pelatihanPPK: "2026-11-28" },
    { id: "s-06", nama: "Fatimah Azzahra", jenisKelamin: "P", unsur: "santri", jabatan: "anggota", aksesKasus: false },
    { id: "s-07", nama: "dr. Rahmat Hidayat", jenisKelamin: "L", unsur: "mitra", jabatan: "anggota", kompetensi: "Kesehatan (Puskesmas Cibungbulang)", aksesKasus: true },
  ] satisfies SatgasMember[],
};

export function satgasMemberById(id: string): SatgasMember | undefined {
  return SATGAS.anggota.find((member) => member.id === id);
}

export interface DemoUser {
  role: Role;
  name: string;
  email: string;
  initials: string;
  /** Baris kedua di kepala halaman, mis. "Ketua Satgas PPK · PP Darul Hikmah" */
  roleLabel: string;
  personelId?: string;
  satgasMemberId?: string;
}

/** Akun contoh per peran untuk mode prototipe. */
export const DEMO_USERS: Record<Role, DemoUser> = {
  pimpinan: { role: "pimpinan", name: "KH. Ahmad Fauzan", email: "pimpinan@darulhikmah.example", initials: "AF", roleLabel: "Pimpinan · PP Darul Hikmah", personelId: "p-01" },
  operator: { role: "operator", name: "Rina Marlina", email: "operator@darulhikmah.example", initials: "RM", roleLabel: "Operator · PP Darul Hikmah", personelId: "p-13" },
  ketua_satgas: { role: "ketua_satgas", name: "Ustadzah Nur Aini", email: "satgas@darulhikmah.example", initials: "NA", roleLabel: "Ketua Satgas PPK · PP Darul Hikmah", personelId: "p-03", satgasMemberId: "s-01" },
  anggota_satgas: { role: "anggota_satgas", name: "Ustadz Hasan Basri", email: "hasan@darulhikmah.example", initials: "HB", roleLabel: "Anggota Satgas PPK · PP Darul Hikmah", personelId: "p-05", satgasMemberId: "s-02" },
  personel: { role: "personel", name: "Ustadz Yusuf Maulana", email: "yusuf@darulhikmah.example", initials: "YM", roleLabel: "Musyrif · PP Darul Hikmah", personelId: "p-06" },
  kankemenag: { role: "kankemenag", name: "Dra. Siti Rohmah", email: "pontren.bogor@kemenag.example", initials: "SR", roleLabel: "Kankemenag Kabupaten Bogor" },
  kanwil: { role: "kanwil", name: "Drs. Bambang Hermawan", email: "pontren.jabar@kemenag.example", initials: "BH", roleLabel: "Kanwil Kemenag Jawa Barat" },
  ditjen: { role: "ditjen", name: "Dr. Arif Setiawan", email: "pra@ditjenpesantren.example", initials: "AS", roleLabel: "Ditjen Pesantren · Nasional" },
};

/**
 * Kata sandi akun contoh di halaman masuk (mode prototipe), dibuat acak. Bukan pengaman: repo ini publik dan
 * pemeriksaannya berjalan di browser, jadi isinya boleh dibagikan ke penguji. Hapus bersama `DEMO_USERS` begitu
 * autentikasi HIMAYAH tersedia.
 */
export const DEMO_PASSWORDS: Record<Role, string> = {
  pimpinan: "semesta-harapan-8693",
  operator: "telaga-gemilang-8945",
  ketua_satgas: "lazuardi-lentera-4257",
  anggota_satgas: "teratai-rembulan-8195",
  personel: "gunung-nirwana-8430",
  kankemenag: "cendana-rimba-8995",
  kanwil: "pualam-merpati-7209",
  ditjen: "cahaya-embun-1941",
};
