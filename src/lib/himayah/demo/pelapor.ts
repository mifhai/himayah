/**
 * Data halaman publik pelapor tanpa akun: `/lapor` (LP-2, LP-8), `/lapor/tablet` (LP-3), `/lacak` (LP-5), dan
 * `/survei` (IX-4). Isinya pilihan jawaban berbahasa anak beserta pemetaannya ke model kasus, kode QR pesantren,
 * token survei, dan contoh kode lacak. Hanya data; ikon dan tampilannya ada di `components/features/pelapor`.
 */
import type { PelaporKedudukan, PublicStepId, TerlaporKedudukan } from "@/lib/himayah/cases";
import { DEMO_PESANTREN, DEMO_WILAYAH } from "@/lib/himayah/demo/pesantren";
import { SATGAS } from "@/lib/himayah/demo/people";
import { KANAL_PESANTREN } from "@/lib/himayah/demo/safeguard";
import { SURVEI_SEMESTER } from "@/lib/himayah/demo/safeindeks";
import type { KanalId } from "@/lib/himayah/juknis";

// ---------- Pesantren dari kode QR ----------

export interface PesantrenPublik {
  id: string;
  /** Kode di tautan QR papan informasi, `/lapor?p=<kode>`: NSPP pesantren */
  kode: string;
  nama: string;
  /** Nama pendek untuk kalimat, mis. "Satgas PPK PP Darul Hikmah" */
  namaPendek: string;
  /** "Kantor Kemenag Kabupaten Bogor": penerima laporan langsung (LP-8) */
  kantorKemenag: string;
  /** Nomor pengaduan yang dikelola Satgas, bukan nomor pribadi pengasuh (Tabel 5.1) */
  nomorPengaduan: string;
  /** Petugas penerima laporan yang dipasang di papan informasi (LP-1) */
  petugas: string[];
  /** Letak kotak pengaduan */
  kotak: string[];
  /** Letak tablet bersama (LP-3) */
  tablet: string;
}

const DARUL_HIKMAH: PesantrenPublik = {
  id: DEMO_PESANTREN.id,
  kode: DEMO_PESANTREN.nspp,
  nama: DEMO_PESANTREN.nama,
  namaPendek: "PP Darul Hikmah",
  kantorKemenag: DEMO_WILAYAH.kankemenag.replace("Kankemenag", "Kantor Kemenag"),
  nomorPengaduan: DEMO_PESANTREN.nomorPengaduan,
  petugas: SATGAS.anggota.filter((member) => member.penerimaLaporan).map((member) => member.nama),
  kotak: KANAL_PESANTREN.kotak.map((item) => item.lokasi),
  tablet: KANAL_PESANTREN.tablet.lokasi,
};

const PESANTREN_PUBLIK: PesantrenPublik[] = [DARUL_HIKMAH];

/**
 * Pesantren dari kode di tautan QR (NSPP atau id). Prototipe hanya punya satu pesantren, jadi kode kosong atau tidak
 * dikenal jatuh ke PP Darul Hikmah. Di produksi, kode yang tidak dikenal meminta pelapor memilih pesantrennya, bukan
 * mengirim ke pesantren bawaan.
 */
export function pesantrenFromKode(kode: string | undefined): PesantrenPublik {
  const wanted = kode?.trim().toLowerCase();
  if (!wanted) return DARUL_HIKMAH;
  return PESANTREN_PUBLIK.find((item) => item.kode === wanted || item.id === wanted) ?? DARUL_HIKMAH;
}

/**
 * Batas panjang isian halaman publik. Ganti dengan `TEXT_LIMITS` begitu kolom laporan publik ditetapkan. Isian inisial
 * sengaja longgar: nama lengkap yang terlanjur diketik anak tetap diterima lalu disimpan sebagai inisial.
 */
export const PELAPOR_LIMITS = {
  cerita: 3000,
  rincian: 120,
  inisial: 40,
  kelas: 40,
  asrama: 60,
  nama: 100,
  kontak: 20,
  pesan: 1000,
} as const;

// ---------- Langkah 2: apa yang terjadi ----------

/** Kartu tambahan di samping `BENTUK_KEKERASAN`, untuk anak yang tidak menemukan kata yang cocok. */
export const BENTUK_LAINNYA = { id: "lainnya", labelAnak: "Hal lain yang membuatku tidak nyaman atau takut" } as const;

export type KapanId = "hari-ini" | "kemarin" | "beberapa-hari" | "beberapa-minggu" | "sudah-lama" | "tidak-ingat";

export const KAPAN_PILIHAN: { id: KapanId; label: string }[] = [
  { id: "hari-ini", label: "Hari ini" },
  { id: "kemarin", label: "Kemarin" },
  { id: "beberapa-hari", label: "Beberapa hari lalu" },
  { id: "beberapa-minggu", label: "Beberapa minggu lalu" },
  { id: "sudah-lama", label: "Sudah lama" },
  { id: "tidak-ingat", label: "Aku tidak ingat" },
];

export type TempatId =
  | "asrama"
  | "kamar-mandi"
  | "kelas"
  | "masjid"
  | "dapur"
  | "lapangan"
  | "kantor"
  | "luar"
  | "internet"
  | "lainnya";

export const TEMPAT_PILIHAN: { id: TempatId; label: string }[] = [
  { id: "asrama", label: "Kamar atau asrama" },
  { id: "kamar-mandi", label: "Kamar mandi" },
  { id: "kelas", label: "Kelas" },
  { id: "masjid", label: "Masjid atau musala" },
  { id: "dapur", label: "Dapur atau ruang makan" },
  { id: "lapangan", label: "Lapangan" },
  { id: "kantor", label: "Kantor atau ruang ustadz" },
  { id: "luar", label: "Di luar pesantren" },
  { id: "internet", label: "Di HP atau internet" },
  { id: "lainnya", label: "Tempat lain" },
];

export type YaTidakTahu = "ya" | "tidak" | "tidak_diketahui";

export const MASIH_TERJADI_PILIHAN: { id: YaTidakTahu; label: string }[] = [
  { id: "ya", label: "Ya, masih terjadi" },
  { id: "tidak", label: "Tidak, sudah berhenti" },
  { id: "tidak_diketahui", label: "Aku tidak tahu" },
];

export const KORBAN_LAIN_PILIHAN: { id: YaTidakTahu; label: string }[] = [
  { id: "ya", label: "Ya, ada" },
  { id: "tidak", label: "Tidak ada" },
  { id: "tidak_diketahui", label: "Aku tidak tahu" },
];

// ---------- Langkah 3: siapa yang melakukannya ----------

export type SiapaId =
  | "ustadz"
  | "musyrif"
  | "pimpinan"
  | "satgas"
  | "kakak-kelas"
  | "teman"
  | "orang-lain"
  | "tidak-tahu";

/**
 * Kata sederhana untuk kedudukan terlapor. Pimpinan dan anggota Satgas mengubah jalur kasus (PRD bagian 8): laporan
 * juga dikirim ke Kankemenag dan tidak terbuka bagi orang yang dilaporkan.
 */
export const SIAPA_PILIHAN: { id: SiapaId; label: string; kedudukan: TerlaporKedudukan }[] = [
  { id: "ustadz", label: "Ustadz atau ustadzah", kedudukan: "pendidik" },
  { id: "musyrif", label: "Musyrif, musyrifah, atau pengurus asrama", kedudukan: "pengasuh" },
  { id: "pimpinan", label: "Pimpinan atau pengasuh pesantren", kedudukan: "pimpinan" },
  { id: "satgas", label: "Anggota Satgas PPK", kedudukan: "anggota_satgas" },
  { id: "kakak-kelas", label: "Kakak kelas atau pengurus santri", kedudukan: "pengurus_santri" },
  { id: "teman", label: "Teman", kedudukan: "santri" },
  { id: "orang-lain", label: "Orang lain", kedudukan: "pihak_ketiga" },
  { id: "tidak-tahu", label: "Aku tidak tahu", kedudukan: "tidak_diketahui" },
];

export type OrangLainId = "kantor" | "pendukung" | "tamu" | "keluarga";

/** Pilihan lanjutan "Orang lain". Tanpa pilihan, kedudukannya pihak ketiga. */
export const ORANG_LAIN_PILIHAN: { id: OrangLainId; label: string; kedudukan: TerlaporKedudukan }[] = [
  { id: "kantor", label: "Pegawai kantor, perpustakaan, atau klinik", kedudukan: "tendik" },
  { id: "pendukung", label: "Petugas dapur, kebersihan, keamanan, atau sopir", kedudukan: "pendukung" },
  { id: "tamu", label: "Tamu atau orang dari luar pesantren", kedudukan: "pihak_ketiga" },
  { id: "keluarga", label: "Keluarga", kedudukan: "keluarga" },
];

/**
 * Anggota Satgas yang bisa membuka kasus, untuk dipilih bila yang dilaporkan anggota Satgas. Susunan Satgas memang
 * diumumkan kepada warga pesantren (Bab V D1), dan dengan memilih nama, orang itu otomatis dikeluarkan dari kasus
 * (LP-12). Perwakilan santri tidak membuka kasus, jadi tidak didaftar.
 */
export const SATGAS_PILIHAN = SATGAS.anggota
  .filter((member) => member.aksesKasus)
  .map((member) => ({
    id: member.id,
    nama: member.nama,
    personelId: "personelId" in member ? member.personelId : undefined,
    ketua: member.jabatan === "ketua",
  }));

// ---------- Langkah 4: tentang kamu ----------

export type KamuId = "korban" | "teman" | "saksi" | "orang-tua" | "lainnya";

export const KAMU_PILIHAN: { id: KamuId; label: string; kedudukan: PelaporKedudukan }[] = [
  { id: "korban", label: "Aku sendiri yang mengalami", kedudukan: "korban" },
  { id: "teman", label: "Temanku yang mengalami", kedudukan: "teman" },
  { id: "saksi", label: "Aku melihatnya", kedudukan: "saksi" },
  { id: "orang-tua", label: "Aku orang tua atau wali", kedudukan: "orang_tua" },
  { id: "lainnya", label: "Lainnya", kedudukan: "lainnya" },
];

export type PetugasPilihanId = "P" | "L" | "bebas";

/** Rekomendasi tinjauan PRD (P1-10): pelapor memilih jenis kelamin petugas yang menghubunginya (Tabel 5.1). */
export const PETUGAS_PILIHAN: { id: PetugasPilihanId; label: string }[] = [
  { id: "P", label: "Petugas perempuan" },
  { id: "L", label: "Petugas laki-laki" },
  { id: "bebas", label: "Siapa saja" },
];

/**
 * Catatan pilihan petugas di laporan. Model kasus belum punya isian untuk ini, jadi untuk sementara dikirim lewat
 * `kebutuhanMendesak` (lihat laporan agen); ganti begitu `CaseRecord.pelapor` punya isian pilihan petugas.
 */
export const PETUGAS_CATATAN: Record<"P" | "L", string> = {
  P: "Ingin dihubungi petugas perempuan",
  L: "Ingin dihubungi petugas laki-laki",
};

// ---------- /lacak ----------

/** Kode lacak contoh di kotak "Mode prototipe" (`DEMO_CASES`). */
export const KODE_LACAK_CONTOH = ["KENANGA-5170", "MELATI-2741", "MAWAR-4821"] as const;

/** Simulasi pembatasan percobaan di browser. Di produksi dibatasi server, dengan jeda yang makin panjang. */
export const LACAK_BATAS = { percobaan: 5, jedaDetik: 60 } as const;

/** Arti tiap langkah status untuk pelapor, tanpa rincian penanganan (Bab V A8). */
export const PUBLIC_STEP_PENJELASAN: Record<PublicStepId, string> = {
  diterima: "Laporanmu sudah masuk dan dicatat.",
  dilindungi: "Petugas sedang memastikan yang mengalami aman.",
  ditangani: "Petugas sedang menangani laporanmu. Rinciannya dijaga kerahasiaannya untuk melindungi semua orang.",
  selesai: "Penanganan sudah selesai. Kalau masih ada yang membuatmu tidak aman, kamu boleh melapor lagi.",
};

// ---------- /lapor/tablet ----------

/** Mode tablet bersama (LP-3): sesi dibersihkan sesudah 90 detik tidak disentuh, kode lacak tampil 60 detik. */
export const TABLET = { diamDetik: 90, peringatanDetik: 10, kodeTampilDetik: 60 } as const;

// ---------- /survei ----------

/**
 * Token survei per pesantren per semester, tercetak di kertas dan QR (`/survei?t=<token>`). Token tidak menunjuk
 * santri, jadi jawabannya tetap anonim.
 */
export const SURVEI_TOKEN = {
  kode: "DH26-GANJIL",
  pesantrenId: DEMO_PESANTREN.id,
  semester: SURVEI_SEMESTER.semester,
  dibuka: SURVEI_SEMESTER.dibuka,
  ditutup: SURVEI_SEMESTER.ditutup,
} as const;

export type UsiaId = "7-12" | "13-15" | "16-18";

export const USIA_PILIHAN: { id: UsiaId; label: string }[] = [
  { id: "7-12", label: "7–12 tahun" },
  { id: "13-15", label: "13–15 tahun" },
  { id: "16-18", label: "16–18 tahun" },
];

export type TempatMelaporId = Extract<KanalId, "petugas" | "kotak" | "telepon" | "daring" | "personel" | "sapa" | "telepontren"> | "orang-tua";

/** Tempat melapor yang diketahui santri (Tabel 8.1, Pengetahuan santri), dengan bahasa anak. */
export const TEMPAT_MELAPOR_PILIHAN: { id: TempatMelaporId; label: string }[] = [
  { id: "petugas", label: "Petugas Satgas PPK di pesantren" },
  { id: "kotak", label: "Kotak pengaduan" },
  { id: "telepon", label: "Nomor telepon atau WhatsApp pengaduan pesantren" },
  { id: "daring", label: "Formulir di HP atau tablet" },
  { id: "personel", label: "Wali kamar, guru BK, atau perawat klinik" },
  { id: "sapa", label: "SAPA 129" },
  { id: "telepontren", label: "Telepontren (WhatsApp Kemenag)" },
  { id: "orang-tua", label: "Orang tua atau wali" },
];

export type OrangDewasaId = "0" | "1" | "2" | "3";

export const ORANG_DEWASA_PILIHAN: { id: OrangDewasaId; label: string }[] = [
  { id: "0", label: "Belum ada" },
  { id: "1", label: "1 orang" },
  { id: "2", label: "2 orang" },
  { id: "3", label: "3 orang atau lebih" },
];

export type RasaAmanId = "1" | "2" | "3" | "4" | "tidak-berlaku";

/** Skala rasa aman empat tingkat, dari yang paling tidak aman. */
export const RASA_AMAN_SKALA: { id: Exclude<RasaAmanId, "tidak-berlaku">; label: string }[] = [
  { id: "1", label: "Tidak aman" },
  { id: "2", label: "Kurang aman" },
  { id: "3", label: "Aman" },
  { id: "4", label: "Sangat aman" },
];

export type RasaAmanTempatId = "asrama" | "kamar-mandi" | "malam";

/** Tiga tempat dan waktu di Tabel 8.1 (Rasa aman santri). Santri tidak mukim bisa menjawab tidak berlaku. */
export const RASA_AMAN_TEMPAT: { id: RasaAmanTempatId; pertanyaan: string; tidakBerlaku?: string }[] = [
  { id: "asrama", pertanyaan: "Seberapa aman perasaanmu di asrama?", tidakBerlaku: "Aku tidak tinggal di asrama" },
  { id: "kamar-mandi", pertanyaan: "Seberapa aman perasaanmu di kamar mandi?" },
  { id: "malam", pertanyaan: "Seberapa aman perasaanmu di pesantren pada malam hari?", tidakBerlaku: "Aku tidak di pesantren pada malam hari" },
];

export type PernahId = "ya" | "tidak" | "tidak-menjawab";

export const PERNAH_PILIHAN: { id: PernahId; label: string }[] = [
  { id: "ya", label: "Ya, pernah" },
  { id: "tidak", label: "Tidak pernah" },
  { id: "tidak-menjawab", label: "Aku tidak mau menjawab" },
];
