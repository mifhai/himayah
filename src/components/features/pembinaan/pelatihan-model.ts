/**
 * Hitungan halaman Pelatihan (GD-8): status tiap kelompok sasaran menurut frekuensi minimal Tabel 4.4,
 * dan cakupan personel yang terlatih dalam 12 bulan (indikator SDM Tabel 8.1). Kehadiran yang dicatat di
 * halaman ini ikut dihitung.
 */
import { RENCANA_PELATIHAN, type KelompokPelatihanId } from "@/lib/himayah/juknis";
import { KEPENGURUSAN_SANTRI, KETERANGAN_SESI, PERTEMUAN_WALI, SEMESTER_BERJALAN } from "@/lib/himayah/demo/pembinaan";
import { PERSONEL, type Personel } from "@/lib/himayah/demo/people";
import { SESI_PELATIHAN } from "@/lib/himayah/demo/safeguard";
import { formatDateId } from "@/lib/formatters";
import { HARI_INI, selisihHari, tambahBulan, tambahHari } from "@/components/features/pembinaan/tanggal";

export interface SesiRow {
  id: string;
  tanggal: string;
  kelompok: KelompokPelatihanId;
  judul: string;
  cara: "daring" | "luring";
  peserta: number;
  /** Belum berlangsung, atau sudah berlangsung tetapi kehadirannya belum dicatat */
  terjadwal: boolean;
  penyelenggara: string;
  tempat?: string;
  /** Personel yang hadir, bila dicatat di halaman ini */
  hadir?: string[];
}

/** Nama pendek kelompok sasaran untuk tabel dan lencana. */
export const KELOMPOK_PENDEK: Record<KelompokPelatihanId, string> = {
  personel: "Seluruh personel",
  pengasuh: "Pengasuh asrama",
  satgas: "Satgas PPK",
  "pengurus-santri": "Pengurus santri",
  santri: "Santri",
  "orang-tua": "Orang tua/wali",
};

/** Kelompok yang pesertanya personel, sehingga kehadirannya dicatat per orang. */
export const KELOMPOK_PERSONEL: KelompokPelatihanId[] = ["personel", "pengasuh", "satgas"];

export function sesiAwal(): SesiRow[] {
  return SESI_PELATIHAN.map((sesi) => ({
    id: sesi.id,
    tanggal: sesi.tanggal,
    kelompok: sesi.kelompok,
    judul: sesi.judul,
    cara: sesi.cara === "daring" ? "daring" : "luring",
    peserta: sesi.peserta,
    terjadwal: !!sesi.terjadwal,
    penyelenggara: KETERANGAN_SESI[sesi.id]?.penyelenggara ?? "Internal pesantren",
    tempat: KETERANGAN_SESI[sesi.id]?.tempat,
  }));
}

export type StatusRencana = "tepat" | "perlu" | "terlambat";

export const STATUS_RENCANA_BADGE: Record<StatusRencana, { label: string; tone: "success" | "warning" | "danger" }> = {
  tepat: { label: "Tepat waktu", tone: "success" },
  perlu: { label: "Perlu dijadwalkan", tone: "warning" },
  terlambat: { label: "Terlambat", tone: "danger" },
};

export interface RencanaView {
  id: KelompokPelatihanId;
  kelompok: string;
  materi: string;
  frekuensi: string;
  terakhir?: SesiRow;
  berikutnya?: SesiRow;
  jatuhTempo?: string;
  status: StatusRencana;
  keterangan: string;
}

/** Batas "segera" sebelum jatuh tempo: kelompok perlu dijadwalkan bila tinggal sekian hari. */
const SEGERA_HARI = 30;

function hitungSatu(rencana: (typeof RENCANA_PELATIHAN)[number], sesi: SesiRow[]): RencanaView {
  const milik = sesi.filter((item) => item.kelompok === rencana.id);
  const terakhir = milik.filter((item) => !item.terjadwal).sort((a, b) => b.tanggal.localeCompare(a.tanggal))[0];
  const berikutnya = milik.filter((item) => item.terjadwal && item.tanggal >= HARI_INI).sort((a, b) => a.tanggal.localeCompare(b.tanggal))[0];
  const dasar = { id: rencana.id, kelompok: rencana.kelompok, materi: rencana.materi, frekuensi: rencana.frekuensi, terakhir, berikutnya };

  // Materi orang tua disampaikan di pertemuan wali yang memuat agenda tetap keamanan santri.
  if (rencana.id === "orang-tua") {
    const pertemuan = PERTEMUAN_WALI.filter((item) => item.terjadwal && item.agendaKeamanan && item.tanggal >= HARI_INI).sort((a, b) =>
      a.tanggal.localeCompare(b.tanggal)
    )[0];
    return pertemuan
      ? { ...dasar, jatuhTempo: pertemuan.tanggal, status: "tepat", keterangan: `Disampaikan di pertemuan wali ${formatDateId(pertemuan.tanggal)}` }
      : { ...dasar, status: "perlu", keterangan: "Jadwalkan pertemuan wali dengan agenda keamanan santri" };
  }

  let jatuhTempo: string;
  if (rencana.id === "pengurus-santri") {
    if (terakhir && terakhir.tanggal >= KEPENGURUSAN_SANTRI.mulai) {
      return { ...dasar, status: "tepat", keterangan: `Sudah dilatih pada awal masa kepengurusan ${KEPENGURUSAN_SANTRI.periode}` };
    }
    jatuhTempo = KEPENGURUSAN_SANTRI.mulai;
  } else if (rencana.id === "santri") {
    if (terakhir && terakhir.tanggal >= SEMESTER_BERJALAN.mulai) {
      return { ...dasar, status: "tepat", keterangan: `Sudah ada sesi pada ${SEMESTER_BERJALAN.nama}` };
    }
    jatuhTempo = SEMESTER_BERJALAN.akhir;
  } else {
    jatuhTempo = terakhir && rencana.bulan ? tambahBulan(terakhir.tanggal, rencana.bulan) : HARI_INI;
  }

  const sisa = selisihHari(HARI_INI, jatuhTempo);
  const jadwal = berikutnya ? `terjadwal ${formatDateId(berikutnya.tanggal)}` : "belum dijadwalkan";
  if (sisa < 0) {
    const sebab =
      rencana.id === "pengurus-santri"
        ? `Belum ada sesi sejak masa kepengurusan dimulai ${formatDateId(jatuhTempo)}`
        : `Lewat ${-sisa} hari dari jatuh tempo`;
    return { ...dasar, jatuhTempo, status: "terlambat", keterangan: `${sebab}; ${jadwal}` };
  }
  if (berikutnya && berikutnya.tanggal <= jatuhTempo) {
    return { ...dasar, jatuhTempo, status: "tepat", keterangan: `Terjadwal ${formatDateId(berikutnya.tanggal)}` };
  }
  if (sisa <= SEGERA_HARI) {
    const sisaTeks = sisa === 0 ? "hari ini" : `sisa ${sisa} hari`;
    const keterangan =
      rencana.id === "santri"
        ? `Paling lambat akhir ${SEMESTER_BERJALAN.nama} (${sisaTeks}); ${jadwal}`
        : `${sisa === 0 ? "Jatuh tempo hari ini" : `Sisa ${sisa} hari sebelum jatuh tempo`}; ${jadwal}`;
    return { ...dasar, jatuhTempo, status: "perlu", keterangan };
  }
  return { ...dasar, jatuhTempo, status: "tepat", keterangan: `Berikutnya paling lambat ${formatDateId(jatuhTempo)}` };
}

export function hitungRencana(sesi: SesiRow[]): RencanaView[] {
  return RENCANA_PELATIHAN.map((rencana) => hitungSatu(rencana, sesi));
}

/** Pelatihan terakhir satu personel: data personel atau kehadiran yang dicatat di halaman ini. */
export function pelatihanTerakhir(person: Personel, sesi: SesiRow[]): string | undefined {
  const dicatat = sesi
    .filter((item) => item.hadir?.includes(person.id))
    .map((item) => item.tanggal)
    .sort();
  const terbaru = dicatat[dicatat.length - 1];
  if (!terbaru) return person.pelatihanTerakhir;
  if (!person.pelatihanTerakhir) return terbaru;
  return terbaru > person.pelatihanTerakhir ? terbaru : person.pelatihanTerakhir;
}

/** Hari terakhir di luar jendela 12 bulan; pelatihan sesudah tanggal ini dihitung. */
export const BATAS_12_BULAN = tambahHari(HARI_INI, -365);

export function terlatih(tanggal: string | undefined): boolean {
  return !!tanggal && tanggal > BATAS_12_BULAN;
}

/** Sama dengan `pelatihanProgress()`, ditambah kehadiran yang dicatat di halaman ini. */
export function cakupanPelatihan(sesi: SesiRow[]) {
  const trained = PERSONEL.filter((person) => terlatih(pelatihanTerakhir(person, sesi))).length;
  return { total: PERSONEL.length, trained, percent: Math.round((trained / PERSONEL.length) * 100) };
}
