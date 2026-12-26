/**
 * Halaman pelapor tanpa akun: formulir `/lapor` (PRD fitur 1), tablet bersama `/lapor/tablet`, dan `/lacak` (fitur 2).
 * Isinya pilihan jawaban berbahasa anak beserta pemetaannya ke model kasus. Laporannya langsung masuk ke Satgas
 * Kementerian Agama; pesantren tidak menerima salinannya. Tampilannya ada di `components/features/pelapor`.
 *
 * Pelapornya juga dari madrasah diniyah, TPQ, dan satpen lain, jadi kalimatnya menyebut "pesantren atau tempat mengaji".
 */
import { PESANTREN, type JenisLembaga, type Pesantren } from "@/lib/himayah/demo/pesantren";
import type { LangkahPublikId, PelaporKedudukan, TerlaporKedudukan, YaTidakTahu } from "@/lib/himayah/kasus";

/**
 * Ubah menjadi `true` hanya sesudah laporan tersimpan di server dan ada petugas piket yang membacanya setiap hari.
 * Selama `false`, setiap halaman pelapor memperingatkan bahwa laporannya belum dibaca siapa pun dan menyebut nomor yang
 * bisa dihubungi. Tanpa peringatan itu, anak yang menemukan halaman ini mengira pertolongan sedang datang.
 */
export const LAPORAN_DITERIMA_PETUGAS: boolean = false;

/** Penerima laporan, dengan kata yang dimengerti anak. */
export const PENERIMA_LAPORAN = "Satgas Kementerian Agama";

// ---------- Pesantren atau tempat mengaji ----------

/** Jenis lembaga dengan kata yang dikenal santri, bukan singkatannya. */
export const JENIS_ANAK: Record<JenisLembaga, string> = {
  pesantren: "Pesantren",
  mdt: "Madrasah diniyah",
  lpq: "Tempat mengaji",
  pdf: "Sekolah di pesantren",
  spm: "Sekolah di pesantren",
  spsa: "Sekolah di pesantren",
  mahad_aly: "Kuliah di pesantren",
};

/** Lembaga dari kode di tautan QR papan informasi, `/lapor?p=<NSPP atau nomor statistik>`. Kode yang tidak dikenal diabaikan. */
export function pesantrenFromKode(kode: string | string[] | undefined): Pesantren | undefined {
  const dicari = typeof kode === "string" ? kode.trim() : "";
  return dicari ? PESANTREN.find((item) => item.nspp === dicari) : undefined;
}

/** Tanpa tanda baca, supaya "al hidayah" dan "baitul quran" cocok dengan "Al-Hidayah" dan "Baitul Qur'an". */
function ratakan(teks: string): string {
  return teks
    .toLowerCase()
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Kata yang menandai jenis lembaga. Tidak ikut dicocokkan dengan namanya, karena sebutan pelapor bisa berbeda dari
 * SIMTREN ("madin" untuk MDT, "TPA" untuk TPQ), tetapi mendahulukan jenis yang ditulis.
 */
const KATA_JENIS: Record<JenisLembaga, readonly string[]> = {
  pesantren: ["pp", "ponpes", "pondok", "pesantren", "pesantran", "dayah"],
  mdt: ["mdt", "mdta", "madin", "madrasah", "diniyah", "takmiliyah"],
  lpq: ["lpq", "tpq", "tpa", "tkq", "rtq"],
  pdf: ["pdf"],
  spm: ["spm", "muadalah"],
  spsa: ["spsa", "pkpps"],
  mahad_aly: ["mahad", "aly"],
};
/** Kata pengantar nama tempat, mis. "di Kec. Cibiru". Wilayahnya sendiri tetap dicocokkan. */
const KATA_TEMPAT = ["di", "desa", "kelurahan", "kel", "kecamatan", "kec", "kabupaten", "kab", "kota"];
const KATA_UMUM = new Set([...Object.values(KATA_JENIS).flat(), ...KATA_TEMPAT]);

/** Pilihan yang ditampilkan sekaligus. Lebih dari ini, pelapor diminta menambahkan nama tempatnya. */
const BATAS_PILIHAN = 5;

/**
 * Pesantren dan satpen yang cocok dengan ketikan pelapor. Di server dicari di data SIMTREN. `lebih` berarti masih ada
 * yang cocok tetapi tidak ditampilkan, karena banyak MDT dan LPQ bernama sama.
 */
export function cariPesantren(teks: string): { pilihan: Pesantren[]; lebih: boolean } {
  const ditulis = ratakan(teks).split(" ");
  const kata = ditulis.filter((item) => item && !KATA_UMUM.has(item));
  if (kata.join("").length < 3) return { pilihan: [], lebih: false };
  const cocok = PESANTREN.filter((item) => {
    const isi = ratakan(`${item.nama} ${item.kecamatan} ${item.kabko}`);
    return kata.every((potongan) => isi.includes(potongan));
  });
  const jenisDitulis = (item: Pesantren) => KATA_JENIS[item.jenis].some((tanda) => ditulis.includes(tanda));
  const urut = [...cocok.filter(jenisDitulis), ...cocok.filter((item) => !jenisDitulis(item))];
  return { pilihan: urut.slice(0, BATAS_PILIHAN), lebih: urut.length > BATAS_PILIHAN };
}

/**
 * Batas panjang isian halaman pelapor. Ganti dengan `TEXT_LIMITS` begitu kolomnya ditetapkan. Isian inisial sengaja
 * longgar: nama lengkap yang terlanjur diketik anak tetap diterima lalu disimpan sebagai inisial.
 */
export const PELAPOR_LIMITS = {
  cerita: 3000,
  rincian: 120,
  inisial: 40,
  pesantren: 100,
  kelas: 40,
  asrama: 60,
  nama: 100,
  kontak: 20,
  pesan: 1000,
} as const;

// ---------- Apa yang terjadi ----------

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

export type TempatId = "asrama" | "kamar-mandi" | "kelas" | "masjid" | "dapur" | "lapangan" | "kantor" | "luar" | "internet" | "lainnya";

export const TEMPAT_PILIHAN: { id: TempatId; label: string }[] = [
  { id: "asrama", label: "Kamar atau asrama" },
  { id: "kamar-mandi", label: "Kamar mandi" },
  { id: "kelas", label: "Kelas" },
  { id: "masjid", label: "Masjid atau musala" },
  { id: "dapur", label: "Dapur atau ruang makan" },
  { id: "lapangan", label: "Lapangan" },
  { id: "kantor", label: "Kantor atau ruang ustadz" },
  { id: "luar", label: "Di luar pesantren atau tempat mengaji" },
  { id: "internet", label: "Di HP atau internet" },
  { id: "lainnya", label: "Tempat lain" },
];

export const MASIH_TERJADI_PILIHAN: { id: YaTidakTahu; label: string }[] = [
  { id: "ya", label: "Ya, masih terjadi" },
  { id: "tidak", label: "Tidak, sudah berhenti" },
  { id: "tidak_diketahui", label: "Aku tidak tahu" },
];

export type BahayaId = "luka" | "ancaman";

/** Dua tanda yang membuat kasus disarankan jalur berat (`usulJalur`). */
export const BAHAYA_PILIHAN: { id: BahayaId; label: string }[] = [
  { id: "luka", label: "Ada yang terluka atau sakit" },
  { id: "ancaman", label: "Ada yang diancam, misalnya supaya diam" },
];

export const KORBAN_LAIN_PILIHAN: { id: YaTidakTahu; label: string }[] = [
  { id: "ya", label: "Ya, ada" },
  { id: "tidak", label: "Tidak ada" },
  { id: "tidak_diketahui", label: "Aku tidak tahu" },
];

// ---------- Siapa yang melakukannya ----------

export type SiapaId = "ustadz" | "musyrif" | "pimpinan" | "keluarga-pimpinan" | "satgas" | "kakak-kelas" | "teman" | "orang-lain" | "tidak-tahu";

/** Kata sederhana untuk kedudukan terlapor. Pimpinan, keluarganya, dan Satgas PPK selalu mengarahkan ke jalur berat. */
export const SIAPA_PILIHAN: { id: SiapaId; label: string; kedudukan: TerlaporKedudukan }[] = [
  { id: "ustadz", label: "Ustadz, ustadzah, atau guru mengaji", kedudukan: "pendidik" },
  { id: "musyrif", label: "Musyrif, musyrifah, atau pengurus asrama", kedudukan: "pengasuh" },
  { id: "pimpinan", label: "Pimpinan, pengasuh, atau pemiliknya", kedudukan: "pimpinan" },
  { id: "keluarga-pimpinan", label: "Keluarga pimpinan, misalnya gus atau ning", kedudukan: "keluarga_pimpinan" },
  { id: "satgas", label: "Petugas Satgas PPK di pesantren", kedudukan: "satgas_pesantren" },
  { id: "kakak-kelas", label: "Kakak kelas atau pengurus santri", kedudukan: "pengurus_santri" },
  { id: "teman", label: "Teman", kedudukan: "santri" },
  { id: "orang-lain", label: "Orang lain", kedudukan: "pihak_ketiga" },
  { id: "tidak-tahu", label: "Aku tidak tahu", kedudukan: "tidak_diketahui" },
];

export type OrangLainId = "pegawai" | "tamu" | "keluarga";

/** Pilihan lanjutan "Orang lain". Tanpa pilihan, kedudukannya pihak ketiga. */
export const ORANG_LAIN_PILIHAN: { id: OrangLainId; label: string; kedudukan: TerlaporKedudukan }[] = [
  { id: "pegawai", label: "Pegawai di sana, misalnya kantor, dapur, atau keamanan", kedudukan: "tendik" },
  { id: "tamu", label: "Tamu atau orang dari luar", kedudukan: "pihak_ketiga" },
  { id: "keluarga", label: "Keluarga di rumah", kedudukan: "pihak_ketiga" },
];

// ---------- Tentang pelapor ----------

export type KamuId = "korban" | "teman" | "saksi" | "orang-tua" | "personel" | "lainnya";

export const KAMU_PILIHAN: { id: KamuId; label: string; kedudukan: PelaporKedudukan }[] = [
  { id: "korban", label: "Aku sendiri yang mengalami", kedudukan: "korban" },
  { id: "teman", label: "Temanku yang mengalami", kedudukan: "teman" },
  { id: "saksi", label: "Aku melihatnya", kedudukan: "saksi" },
  { id: "orang-tua", label: "Aku orang tua atau wali", kedudukan: "orang_tua" },
  { id: "personel", label: "Aku mengajar atau bekerja di sana", kedudukan: "personel" },
  { id: "lainnya", label: "Lainnya", kedudukan: "masyarakat" },
];

export type PetugasPilihanId = "P" | "L" | "bebas";

/** Jenis kelamin petugas yang menghubungi pelapor (juknis Tabel 5.1). */
export const PETUGAS_PILIHAN: { id: PetugasPilihanId; label: string }[] = [
  { id: "P", label: "Petugas perempuan" },
  { id: "L", label: "Petugas laki-laki" },
  { id: "bebas", label: "Siapa saja" },
];

// ---------- /lacak ----------

/** Simulasi pembatasan percobaan di browser. Di server jedanya makin panjang, supaya kode tidak bisa ditebak. */
export const LACAK_BATAS = { percobaan: 5, jedaDetik: 60 } as const;

/** Arti tiap langkah status untuk pelapor, tanpa rincian penanganan (juknis Bab V A8). */
export const LANGKAH_PENJELASAN: Record<LangkahPublikId, string> = {
  diterima: "Laporanmu sudah masuk dan dicatat.",
  dilindungi: "Petugas sedang memastikan yang mengalami aman.",
  ditangani: "Petugas sedang menangani laporanmu. Rinciannya dijaga kerahasiaannya untuk melindungi semua orang.",
  selesai: "Penanganan sudah selesai. Kalau masih ada yang membuatmu tidak aman, kamu boleh melapor lagi.",
};

// ---------- /lapor/tablet ----------

/** Tablet bersama: sesi dibersihkan sesudah 90 detik tidak disentuh, dan kode lacak tampil 60 detik. */
export const TABLET = { diamDetik: 90, peringatanDetik: 10, kodeTampilDetik: 60 } as const;
