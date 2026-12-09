/**
 * Rapor PRA dan instrumen PRA draf (PR-3 sampai PR-5). Sembilan dimensi dan lima level sudah ditetapkan
 * (juknis Bab II E, keputusan 5 PRD); isi indikator di sini hanya contoh yang wajar untuk prototipe. Isi
 * resminya mengikuti KMA 91/2025 dan disahkan Ditjen Pesantren, dan Rapor PRA baru dibuka sesudah instrumen
 * versi 1 disahkan.
 */
import type { SafeindeksDimensiId } from "@/lib/himayah/juknis";

/** Id sama dengan `DIMENSI_PRA` di juknis. */
export type DimensiPraId =
  | "kebijakan"
  | "sdm"
  | "lingkungan"
  | "pengasuhan"
  | "partisipasi"
  | "kesehatan"
  | "pengaduan"
  | "orang-tua"
  | "pemantauan";

export type LevelPra = 1 | 2 | 3 | 4 | 5;

export const LEVEL_PRA: LevelPra[] = [1, 2, 3, 4, 5];

/**
 * Dimensi SAFEINDEKS yang sepadan dengan dimensi PRA. PRD menyebut "dimensi keamanan" diambil dari
 * SAFEINDEKS, padahal juknis Bab II E tidak memuat dimensi itu; di sini keenam dimensi SAFEINDEKS dipetakan
 * ke dimensi PRA yang isinya sama. Tiga dimensi lain diisi pesantren dari data lain.
 */
export const PADANAN_SAFEINDEKS: Record<SafeindeksDimensiId, DimensiPraId> = {
  kebijakan: "kebijakan",
  sdm: "sdm",
  prosedur: "pengaduan",
  lingkungan: "lingkungan",
  partisipasi: "partisipasi",
  pemantauan: "pemantauan",
};

export type DimensiIsianLain = "pengasuhan" | "kesehatan" | "orang-tua";

export const DIMENSI_ISIAN_LAIN: DimensiIsianLain[] = ["pengasuhan", "kesehatan", "orang-tua"];

/** Dimensi SAFEINDEKS untuk satu dimensi PRA, atau kosong bila diisi dari data lain. */
export function safeindeksUntuk(dimensi: string): SafeindeksDimensiId | undefined {
  return (Object.keys(PADANAN_SAFEINDEKS) as SafeindeksDimensiId[]).find((id) => PADANAN_SAFEINDEKS[id] === dimensi);
}

/**
 * Perkiraan level dimensi dari skor SAFEINDEKS padanannya (aturan draf contoh): di bawah 30% level 1,
 * 30–59% level 2, 60–89% level 3, 90% ke atas level 4. SAFEINDEKS hanya mengukur indikator minimum, jadi
 * level 5 tidak bisa dicapai dari skornya saja.
 */
export const AMBANG_SKOR = [
  { level: 1 as LevelPra, dari: 0 },
  { level: 2 as LevelPra, dari: 30 },
  { level: 3 as LevelPra, dari: 60 },
  { level: 4 as LevelPra, dari: 90 },
];

export function levelDariSkor(skor: number): LevelPra {
  let level: LevelPra = 1;
  for (const ambang of AMBANG_SKOR) if (skor >= ambang.dari) level = ambang.level;
  return level;
}

export interface IndikatorLevel {
  level: LevelPra;
  teks: string;
  /** Indikator kunci: wajib terpenuhi untuk mengakui level itu */
  kunci?: boolean;
}

/** Instrumen PRA versi 1 (draf contoh): satu indikator per level, satu indikator kunci per dimensi. */
export const INSTRUMEN_DRAF: Record<DimensiPraId, IndikatorLevel[]> = {
  kebijakan: [
    { level: 1, teks: "Pimpinan menyatakan komitmen tanpa kekerasan dalam pengumuman atau pertemuan." },
    { level: 2, teks: "Draf kebijakan pelindungan disusun tim yang melibatkan santri dan orang tua." },
    { level: 3, teks: "Seluruh pernyataan SAFEINDEKS dimensi Kebijakan bernilai Sudah: kebijakan ber-SK, kode etik ditandatangani, tata tertib bebas hukuman fisik.", kunci: true },
    { level: 4, teks: "Kebijakan disosialisasikan kepada seluruh personel, santri, dan orang tua dengan bukti penerimaan." },
    { level: 5, teks: "Kebijakan ditinjau berkala bersama santri dan orang tua, dan dipakai sebagai rujukan pesantren lain." },
  ],
  sdm: [
    { level: 1, teks: "Sebagian personel pernah mendapat sosialisasi pelindungan santri." },
    { level: 2, teks: "Satgas dan pengasuh asrama mengikuti pelatihan dasar." },
    { level: 3, teks: "Personel baru melalui rekrutmen aman dan orientasi sebelum bertugas.", kunci: true },
    { level: 4, teks: "Seluruh personel mengikuti pelatihan penyegaran setiap tahun." },
    { level: 5, teks: "Pesantren punya pelatih internal yang juga melatih personel pesantren lain." },
  ],
  lingkungan: [
    { level: 1, teks: "Kamar mandi dan asrama dipisah menurut jenis kelamin." },
    { level: 2, teks: "Kamar mandi tertutup dan berkunci dari dalam; jalur utama terang pada malam hari." },
    { level: 3, teks: "Titik rawan dipetakan bersama santri dan perbaikannya dilacak.", kunci: true },
    { level: 4, teks: "Titik rawan prioritas sudah ditangani; ruang konsultasi terlihat dari luar." },
    { level: 5, teks: "Pemetaan diulang tiap tahun dengan hasil survei rasa aman santri sebagai acuan." },
  ],
  pengasuhan: [
    { level: 1, teks: "Setiap asrama punya pengasuh yang ditugaskan." },
    { level: 2, teks: "Piket malam sekurang-kurangnya dua pengasuh di setiap asrama." },
    { level: 3, teks: "Seluruh pengasuh menerapkan pendisiplinan positif; hukuman fisik tidak dipakai.", kunci: true },
    { level: 4, teks: "Rasio pengasuh memadai siang dan malam; supervisi asrama terjadwal." },
    { level: 5, teks: "Setiap santri punya wali asuh yang dikenalnya dan ditemui rutin." },
  ],
  partisipasi: [
    { level: 1, teks: "Santri mendapat informasi tentang hak dan cara melapor." },
    { level: 2, teks: "Forum santri ada dan bertemu berkala." },
    { level: 3, teks: "Perwakilan santri ikut menyusun tata tertib dan memetakan titik rawan.", kunci: true },
    { level: 4, teks: "Pendapat santri dari forum dan survei ditindaklanjuti dan hasilnya diumumkan." },
    { level: 5, teks: "Kelompok dukungan sebaya berjalan dan terhubung dengan Satgas." },
  ],
  kesehatan: [
    { level: 1, teks: "Tersedia kotak P3K dan petugas yang bisa dihubungi saat santri sakit." },
    { level: 2, teks: "Ada klinik atau ruang kesehatan dengan tenaga kesehatan terjadwal." },
    { level: 3, teks: "Santri sakit tercatat dan orang tua dikabari paling lama 1 × 24 jam.", kunci: true },
    { level: 4, teks: "Menu gizi seimbang disusun tenaga gizi dan diperiksa berkala." },
    { level: 5, teks: "Kerja sama dengan puskesmas untuk pemeriksaan berkala dan kesehatan jiwa." },
  ],
  pengaduan: [
    { level: 1, teks: "Ada satu kanal pengaduan yang diketahui sebagian santri." },
    { level: 2, teks: "Satgas dibentuk dan tiga kanal pelaporan tersedia." },
    { level: 3, teks: "Seluruh pernyataan SAFEINDEKS dimensi Prosedur dan Kelembagaan bernilai Sudah.", kunci: true },
    { level: 4, teks: "Laporan ditindaklanjuti dalam 1 × 24 jam dan tenggat Tabel 5.2 dipatuhi." },
    { level: 5, teks: "Survei menunjukkan santri tahu cara melapor dan merasa didengar." },
  ],
  "orang-tua": [
    { level: 1, teks: "Orang tua menerima tata tertib saat pendaftaran." },
    { level: 2, teks: "Pertemuan wali diadakan sekurang-kurangnya sekali setahun." },
    { level: 3, teks: "Orang tua menerima kebijakan pelindungan dan kanal pengaduan, dengan bukti penerimaan.", kunci: true },
    { level: 4, teks: "Perwakilan orang tua ikut penilaian mandiri dan penyusunan kebijakan." },
    { level: 5, teks: "Forum orang tua aktif membantu pemantauan dan edukasi pengasuhan." },
  ],
  pemantauan: [
    { level: 1, teks: "Kejadian dicatat di buku register." },
    { level: 2, teks: "Register kasus rahasia berjalan dan penilaian mandiri dilakukan setahun sekali." },
    { level: 3, teks: "RTL dibuat untuk setiap jawaban Belum dan Sebagian, dengan penanggung jawab dan tenggat." },
    { level: 4, teks: "Survei anonim santri dan laporan semesteran sudah berjalan sekurang-kurangnya satu siklus.", kunci: true },
    { level: 5, teks: "Hasil pemantauan dipakai memperbarui kebijakan dan disampaikan kepada warga pesantren." },
  ],
};

export type VersiStatus = "arsip" | "menunggu" | "disahkan";

export const INSTRUMEN_VERSI: { versi: string; tanggal: string; status: VersiStatus; catatan: string }[] = [
  {
    versi: "0.1",
    tanggal: "2026-10-20",
    status: "arsip",
    catatan: "Draf awal tim PRA Ditjen dari KMA 91/2025: sembilan dimensi dan lima level.",
  },
  {
    versi: "0.2",
    tanggal: "2026-11-16",
    status: "arsip",
    catatan: "Disesuaikan dengan juknis Himayatu Tholabah; dimensi yang sepadan dipetakan ke SAFEINDEKS.",
  },
  {
    versi: "1",
    tanggal: "2026-12-04",
    status: "menunggu",
    catatan: "Diajukan untuk pengesahan sesudah uji keterbacaan di tiga pesantren pilot.",
  },
];

/**
 * Isian pesantren untuk dimensi tanpa padanan SAFEINDEKS. Masih perkiraan sendiri untuk simulasi; pada
 * penilaian resmi tiap isian disertai bukti dan diverifikasi tim PRA Kankemenag (keputusan 10).
 */
export const ISIAN_LAIN_AWAL: Record<DimensiIsianLain, { level: LevelPra; bukti: string }> = {
  pengasuhan: {
    level: 2,
    bukti:
      "17 pengasuh asrama untuk 742 santri mukim; piket malam dua pengasuh di setiap asrama; pelatihan pendisiplinan positif baru untuk musyrif putra.",
  },
  kesehatan: {
    level: 3,
    bukti:
      "Klinik dengan perawat setiap hari; kunjungan klinik ke asrama pagi dan malam sejak RTL-08 selesai; menu disusun juru masak, belum diperiksa tenaga gizi.",
  },
  "orang-tua": {
    level: 2,
    bukti:
      "Pertemuan wali tiap awal semester; perwakilan komite orang tua ikut tim penilai SAFEINDEKS; konfirmasi kebijakan 0 dari 768 wali karena kebijakan belum ditetapkan.",
  },
};

/** Dimensi SAFEINDEKS yang seluruh pernyataannya wajib bernilai Sudah untuk level 3 (keputusan 12). */
export const SYARAT_LEVEL_3: SafeindeksDimensiId[] = ["kebijakan", "prosedur"];

/**
 * Level keseluruhan (aturan draf contoh): rata-rata level dimensi dibulatkan ke bawah, lalu dibatasi syarat
 * keputusan 12. Tanpa syarat level 3 paling tinggi level 2; tanpa syarat level 4 paling tinggi level 3.
 */
export function levelKeseluruhan(
  levels: LevelPra[],
  syarat: { level3: boolean; level4: boolean }
): { rataRata: number; level: LevelPra; dibatasi?: 3 | 4 } {
  const rataRata = levels.reduce<number>((sum, level) => sum + level, 0) / Math.max(levels.length, 1);
  let level = Math.max(1, Math.min(5, Math.floor(rataRata))) as LevelPra;
  let dibatasi: 3 | 4 | undefined;
  if (level >= 3 && !syarat.level3) {
    level = 2;
    dibatasi = 3;
  } else if (level >= 4 && !syarat.level4) {
    level = 3;
    dibatasi = 4;
  }
  return { rataRata, level, dibatasi };
}
