/**
 * Keadaan SAFEGUARD pesantren contoh: kebijakan, tata tertib, kanal, pelatihan, dan orang tua. Angka
 * di Beranda, SAFEINDEKS, dan dasbor Kemenag dihitung dari sini supaya sama di semua halaman.
 */
import { demoNow } from "@/lib/himayah/clock";
import type { LangkahAwalId } from "@/lib/himayah/juknis";
import { PERSONEL, SATGAS } from "@/lib/himayah/demo/people";
import { DEMO_PESANTREN } from "@/lib/himayah/demo/pesantren";

/** GD-1: draf kebijakan per unsur Bab IV A (id dari `UNSUR_KEBIJAKAN`). */
export const KEBIJAKAN = {
  status: "draf" as "draf" | "ditetapkan",
  versi: "Draf 2",
  diperbarui: "2026-12-05",
  unsurTerisi: ["komitmen", "ruang-lingkup", "definisi", "kode-etik", "pelaporan", "pelindungan-pelapor", "sanksi", "kerahasiaan"],
  /** Langkah praktis a–g yang sudah dilakukan */
  langkahSelesai: ["a", "b", "c"],
  timPenyusun: ["KH. Ahmad Fauzan", "Ustadzah Nur Aini", "Ustadz Abdul Karim", "Dewi Lestari", "Perwakilan santri putra dan putri", "Perwakilan komite orang tua"],
  skNomor: undefined as string | undefined,
  ditetapkanAt: undefined as string | undefined,
  /** Kebijakan wajib ditinjau paling lama dua tahun sekali (GD-5) */
  tinjauBerikutnya: undefined as string | undefined,
};

export interface PasalTataTertib {
  id: string;
  pasal: string;
  bunyi: string;
  temuan: "hukuman-fisik" | "merendahkan" | "kewenangan-senior" | "komunikasi" | "aman";
  status: "ditandai" | "direvisi" | "disahkan";
  usulan?: string;
}

/** GD-2: tinjauan tata tertib. Penanda dibuat otomatis dari kata kunci, lalu diperiksa tim. */
export const TATA_TERTIB = {
  dokumen: "Tata Tertib Santri 2025/2026",
  diunggah: "2026-11-12",
  jumlahPasal: 48,
  pasal: [
    { id: "tt-09", pasal: "Pasal 9 ayat (3)", bunyi: "Santri yang terlambat salat berjamaah dikenai hukuman berdiri di halaman masjid selama satu jam.", temuan: "hukuman-fisik", status: "direvisi", usulan: "Santri yang terlambat diajak berbicara oleh wali kamar untuk mencari sebabnya dan ditugasi menjadi pengingat jamaah selama satu pekan." },
    { id: "tt-14", pasal: "Pasal 14 ayat (2)", bunyi: "Pengurus kamar berwenang memberi sanksi kepada santri yang melanggar ketertiban kamar.", temuan: "kewenangan-senior", status: "ditandai", usulan: "Pengurus kamar mencatat dan melaporkan pelanggaran kepada musyrif; sanksi hanya diberikan pengasuh yang berwenang." },
    { id: "tt-21", pasal: "Pasal 21", bunyi: "Telepon genggam santri disita selama satu semester bila kedapatan dibawa ke asrama.", temuan: "komunikasi", status: "direvisi", usulan: "Telepon dititipkan dengan tanda terima; santri tetap mendapat jadwal komunikasi dengan orang tua melalui telepon kantor asrama." },
    { id: "tt-33", pasal: "Pasal 33 ayat (1)", bunyi: "Santri yang melanggar berat diumumkan namanya di depan apel pagi.", temuan: "merendahkan", status: "disahkan", usulan: "Pelanggaran ditangani secara pribadi oleh pengasuh dan orang tua tanpa diumumkan." },
  ] satisfies PasalTataTertib[],
};

/** LP-1 dan LP-6: kanal internal yang terpasang di pesantren. */
export const KANAL_PESANTREN = {
  papanDicetak: "2026-11-24",
  papanDipasang: ["Serambi masjid", "Lorong asrama putra", "Lorong asrama putri", "Klinik"],
  diverifikasi: "2026-11-24",
  verifikasiBerikutnya: "2027-02-24",
  internal: [
    { id: "petugas", aktif: true, keterangan: "Ustadzah Nur Aini dan Ustadz Hasan Basri" },
    { id: "kotak", aktif: true, keterangan: "Dua kotak: dekat klinik dan perpustakaan putri" },
    { id: "telepon", aktif: true, keterangan: DEMO_PESANTREN.nomorPengaduan },
    { id: "daring", aktif: true, keterangan: "Tautan, kode QR, dan tablet bersama di klinik" },
    { id: "personel", aktif: true, keterangan: "Wali kamar, guru BK, dan perawat klinik" },
  ],
  kotak: [
    { id: "kotak-klinik", lokasi: "Dekat klinik", dibukaTerakhir: "2026-12-07", olehAnggota: ["s-04", "s-05"] },
    { id: "kotak-perpus", lokasi: "Perpustakaan putri", dibukaTerakhir: "2026-11-30", olehAnggota: ["s-01", "s-03"] },
  ],
  tablet: { lokasi: "Ruang tunggu klinik", aktifSejak: "2026-11-26" },
};

/** GD-8: sesi pelatihan safeguarding yang sudah dan akan diselenggarakan. */
export const SESI_PELATIHAN = [
  { id: "pl-01", tanggal: "2025-12-06", kelompok: "personel" as const, judul: "Penyegaran kode etik", cara: "luring", peserta: 17 },
  { id: "pl-02", tanggal: "2026-06-20", kelompok: "pengasuh" as const, judul: "Pendisiplinan positif untuk musyrif", cara: "luring", peserta: 14 },
  { id: "pl-03", tanggal: "2026-11-28", kelompok: "satgas" as const, judul: "Pelatihan dasar Satgas PPK (UPTD PPA Kab. Bogor)", cara: "daring", peserta: 8 },
  { id: "pl-04", tanggal: "2026-12-14", kelompok: "personel" as const, judul: "Orientasi juknis untuk seluruh personel", cara: "luring", peserta: 0, terjadwal: true },
];

/** GD-6: konfirmasi penerimaan kebijakan oleh orang tua. */
export const ORANG_TUA = {
  jumlahWali: 768,
  dikirim: 0,
  dikonfirmasi: 0,
  catatan: "Menunggu kebijakan ditetapkan; konfirmasi dikirim lewat tautan WhatsApp dan formulir kertas.",
};

export function kodeEtikProgress() {
  const total = PERSONEL.length;
  const signed = PERSONEL.filter((person) => person.kodeEtik.status === "ditandatangani").length;
  const thirdParty = PERSONEL.filter((person) => person.kategori === "pihak_ketiga");
  const thirdPartySigned = thirdParty.filter((person) => person.kodeEtik.status === "ditandatangani").length;
  return { total, signed, percent: Math.round((signed / total) * 100), thirdParty: thirdParty.length, thirdPartySigned };
}

export function pelatihanProgress() {
  const yearAgo = demoNow().getTime() - 365 * 24 * 60 * 60 * 1000;
  const trained = PERSONEL.filter((person) => person.pelatihanTerakhir && Date.parse(person.pelatihanTerakhir) >= yearAgo).length;
  return { total: PERSONEL.length, trained, percent: Math.round((trained / PERSONEL.length) * 100) };
}

export type LangkahStatus = "selesai" | "berjalan" | "belum";

/** Status lima langkah awal Bab IX untuk pesantren contoh, dengan bukti dari modul asalnya. */
export function langkahAwalStatus(): Record<LangkahAwalId, { status: LangkahStatus; bukti: string; href: string }> {
  const kodeEtik = kodeEtikProgress();
  const tataTertibOpen = TATA_TERTIB.pasal.filter((item) => item.status !== "disahkan").length;
  return {
    "tata-tertib": {
      status: tataTertibOpen === 0 ? "selesai" : "berjalan",
      bukti: `${TATA_TERTIB.pasal.length} pasal ditandai, ${tataTertibOpen} belum disahkan`,
      href: "/safeguard/tata-tertib",
    },
    satgas: { status: "selesai", bukti: `SK ${SATGAS.skNomor}, tembusan ke Kankemenag terkirim`, href: "/safeguard/satgas" },
    kanal: { status: "selesai", bukti: `Papan informasi terpasang di ${KANAL_PESANTREN.papanDipasang.length} lokasi`, href: "/safelapor/kanal" },
    "kode-etik": {
      status: kodeEtik.signed === kodeEtik.total ? "selesai" : "berjalan",
      bukti: `${kodeEtik.signed} dari ${kodeEtik.total} personel menandatangani`,
      href: "/safeguard/kode-etik",
    },
    pelatihan: { status: "berjalan", bukti: "Satgas sudah dilatih; orientasi personel 14 Desember", href: "/safeguard/pelatihan" },
  };
}
