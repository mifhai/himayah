/**
 * Hitungan modul Pantauan dan Dasbor wilayah: cakupan menurut peran, rekap agregat, penyamaran kelompok
 * kecil, indikator Tabel 8.1, dan peringatan dini. Semua hanya angka; isi kasus tidak pernah dibaca di
 * sini kecuali untuk menghitung jumlahnya (PRD bagian 8, aturan 5).
 */
import { useMemo } from "react";
import { useCurrentUser } from "@/lib/auth/current-user";
import { DEMO_NOW_ISO, MS, formatDueIn } from "@/lib/himayah/clock";
import type { CaseStatus, StageId } from "@/lib/himayah/cases";
import { useAccessLog, useAllCases } from "@/lib/himayah/demo-store";
import { DEMO_WILAYAH, PESANTREN_CALENDAR } from "@/lib/himayah/demo/pesantren";
import {
  BULAN_PANTAUAN,
  CAKUPAN_AKUN,
  PILOT_PESANTREN,
  PROVINSI,
  SEMESTER_BERJALAN,
  ringkasJejak,
  ringkasKasus,
  type KasusBulanan,
  type KualifikasiAtauBelum,
  type PilotPesantren,
  type ProvinsiKode,
  type RingkasanKasus,
  type WilayahLevel,
} from "@/lib/himayah/demo/wilayah";
import { LANGKAH_AWAL, type LayananRujukanId, type SafeindeksDimensiId } from "@/lib/himayah/juknis";
import { canOpen, type Role } from "@/lib/himayah/roles";
import { formatNumber, formatPercent } from "@/lib/formatters";
import { usePantauan } from "@/components/features/pantauan/pantauan-store";
import type { ProvinceMapStat } from "@/types/chart";

export const NOW_MS = Date.parse(DEMO_NOW_ISO);

/* ------------------------------------------------------------------ */
/* Cakupan                                                              */
/* ------------------------------------------------------------------ */

/** Pesantren pilot dengan angka PP Darul Hikmah dari register contoh yang sedang berjalan. */
export function usePilotRows(): PilotPesantren[] {
  const cases = useAllCases();
  const log = useAccessLog();
  const { levelAwal } = usePantauan();
  return useMemo(
    () =>
      PILOT_PESANTREN.map((row) => {
        let next = row;
        if (row.dariRegister) {
          // Laporan yang dikirim langsung ke Kankemenag tidak masuk register pesantren, jadi tidak ikut rekapnya.
          const own = cases.filter((record) => record.pesantrenId === row.id && record.channel !== "kankemenag");
          next = {
            ...row,
            kasus: ringkasKasus(own, PESANTREN_CALENDAR),
            jejakAkses: ringkasJejak(log, new Set(own.map((record) => record.id))),
          };
        }
        const level = levelAwal[row.id];
        return level ? { ...next, levelAwal: level } : next;
      }),
    [cases, log, levelAwal]
  );
}

export interface BagianWilayah {
  id: string;
  nama: string;
  rows: PilotPesantren[];
  provinsiKode?: ProvinsiKode;
}

export interface Wilayah {
  role: Role;
  level: WilayahLevel | null;
  /** Nama cakupan, mis. "Kabupaten Bogor" */
  nama: string;
  /** Kantor pemilik akun, mis. "Kankemenag Kabupaten Bogor" */
  instansi: string;
  rows: PilotPesantren[];
  /** Pembagian di bawah cakupan: kab/kota untuk Kanwil, provinsi untuk Ditjen, kosong untuk Kankemenag */
  bagian: BagianWilayah[];
  /** Sebutan bagian dalam kalimat, mis. "kab/kota" */
  bagianLabel: string | null;
  /** Kepala kolom bagian, mis. "Kab/Kota" */
  bagianJudul: string | null;
}

function kelompokkan(rows: PilotPesantren[], key: (row: PilotPesantren) => string): BagianWilayah[] {
  const groups = new Map<string, PilotPesantren[]>();
  for (const row of rows) groups.set(key(row), [...(groups.get(key(row)) ?? []), row]);
  return [...groups].map(([nama, items]) => ({ id: nama, nama, rows: items, provinsiKode: items[0]?.provinsiKode }));
}

export function wilayahUntuk(role: Role, all: PilotPesantren[]): Wilayah {
  if (role === "kankemenag") {
    return {
      role,
      level: "kabko",
      nama: CAKUPAN_AKUN.kankemenag.nama,
      instansi: DEMO_WILAYAH.kankemenag,
      rows: all.filter((row) => row.kabko === CAKUPAN_AKUN.kankemenag.kabko),
      bagian: [],
      bagianLabel: null,
      bagianJudul: null,
    };
  }
  if (role === "kanwil") {
    const rows = all.filter((row) => row.provinsiKode === CAKUPAN_AKUN.kanwil.provinsiKode);
    return {
      role,
      level: "provinsi",
      nama: CAKUPAN_AKUN.kanwil.nama,
      instansi: DEMO_WILAYAH.kanwil,
      rows,
      bagian: kelompokkan(rows, (row) => row.kabko),
      bagianLabel: "kab/kota",
      bagianJudul: "Kab/Kota",
    };
  }
  if (role === "ditjen") {
    return {
      role,
      level: "nasional",
      nama: CAKUPAN_AKUN.ditjen.nama,
      instansi: DEMO_WILAYAH.ditjen,
      rows: all,
      bagian: PROVINSI.map((provinsi) => ({
        id: provinsi.kode,
        nama: provinsi.nama,
        provinsiKode: provinsi.kode,
        rows: all.filter((row) => row.provinsiKode === provinsi.kode),
      })),
      bagianLabel: "provinsi",
      bagianJudul: "Provinsi",
    };
  }
  return { role, level: null, nama: "", instansi: "", rows: [], bagian: [], bagianLabel: null, bagianJudul: null };
}

export function useWilayah(): Wilayah {
  const { role } = useCurrentUser();
  const all = usePilotRows();
  return useMemo(() => wilayahUntuk(role, all), [role, all]);
}

/** Kankemenag melihat skor dan rekap kasus per pesantren; Kanwil dan Ditjen hanya angka agregat (PRD bagian 8). */
export function bolehRinciPesantren(role: Role): boolean {
  return role === "kankemenag";
}

/* ------------------------------------------------------------------ */
/* Langkah awal Bab IX                                                  */
/* ------------------------------------------------------------------ */

export type LangkahState = "tepat" | "terlambat" | "berjalan" | "lewat";

export interface LangkahInfo {
  selesai: number;
  hariKe: number;
  state: LangkahState;
  tuntasHariKe?: number;
  lewatHari: number;
  sisaHari: number;
}

/** Lima langkah awal dihitung 30 hari sejak akun aktif (metrik PRD bagian 9). */
export function langkahInfo(row: PilotPesantren, now: number = NOW_MS): LangkahInfo {
  const aktif = Date.parse(row.akunAktif);
  const hariKe = Math.floor((now - aktif) / MS.DAY) + 1;
  const steps = LANGKAH_AWAL.map((step) => row.langkah[step.id]);
  const selesai = steps.filter((step) => step.status === "selesai").length;
  const batas = aktif + 30 * MS.DAY;
  if (selesai === steps.length) {
    const tuntas = Math.max(...steps.map((step) => (step.selesaiAt ? Date.parse(step.selesaiAt) : now)));
    return {
      selesai,
      hariKe,
      state: tuntas <= batas ? "tepat" : "terlambat",
      tuntasHariKe: Math.floor((tuntas - aktif) / MS.DAY) + 1,
      lewatHari: 0,
      sisaHari: 0,
    };
  }
  return {
    selesai,
    hariKe,
    state: now > batas ? "lewat" : "berjalan",
    lewatHari: Math.max(0, hariKe - 30),
    sisaHari: Math.max(0, 30 - hariKe + 1),
  };
}

export function ringkasLangkah(rows: PilotPesantren[]) {
  const info = rows.map((row) => langkahInfo(row));
  return {
    tepat: info.filter((item) => item.state === "tepat").length,
    terlambat: info.filter((item) => item.state === "terlambat").length,
    berjalan: info.filter((item) => item.state === "berjalan").length,
    lewat: info.filter((item) => item.state === "lewat").length,
  };
}

/* ------------------------------------------------------------------ */
/* SAFEINDEKS                                                           */
/* ------------------------------------------------------------------ */

const DIMENSI: SafeindeksDimensiId[] = ["kebijakan", "sdm", "prosedur", "lingkungan", "partisipasi", "pemantauan"];

/** Skor keseluruhan 0–100: rata-rata enam dimensi yang masing-masing lima pernyataan. */
export function skorKeseluruhan(row: PilotPesantren): number | undefined {
  const skor = row.safeindeks.skor;
  if (!skor) return undefined;
  return Math.round(DIMENSI.reduce((sum, dim) => sum + skor[dim], 0) / DIMENSI.length);
}

export function rataSafeindeks(rows: PilotPesantren[]): number | null {
  const scores = rows.map(skorKeseluruhan).filter((value): value is number => value !== undefined);
  return scores.length ? Math.round(scores.reduce((sum, value) => sum + value, 0) / scores.length) : null;
}

export function rataDimensi(rows: PilotPesantren[]): { dimensi: SafeindeksDimensiId; skor: number | null }[] {
  return DIMENSI.map((dimensi) => {
    const values = rows.flatMap((row) => (row.safeindeks.skor ? [row.safeindeks.skor[dimensi]] : []));
    return { dimensi, skor: values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : null };
  });
}

export function hitungStatusSafeindeks(rows: PilotPesantren[]) {
  return {
    dikirim: rows.filter((row) => row.safeindeks.status === "dikirim").length,
    draf: rows.filter((row) => row.safeindeks.status === "draf").length,
    belum: rows.filter((row) => row.safeindeks.status === "belum").length,
  };
}

/** Warna skor: hijau 80 ke atas, kuning 50–79, merah di bawah 50. */
export function toneSkor(skor: number): "success" | "warning" | "danger" {
  if (skor >= 80) return "success";
  if (skor >= 50) return "warning";
  return "danger";
}

/* ------------------------------------------------------------------ */
/* Kasus agregat                                                        */
/* ------------------------------------------------------------------ */

function tambahBulan(a: KasusBulanan, b: KasusBulanan): KasusBulanan {
  return { masuk: a.masuk + b.masuk, tepat24: a.tepat24 + b.tepat24, diukur: a.diukur + b.diukur };
}

/** Menjumlahkan rekap kasus beberapa pesantren. */
export function gabungKasus(list: RingkasanKasus[]): RingkasanKasus {
  const status: Record<CaseStatus, number> = { baru: 0, ditangani: 0, keputusan: 0, pemulihan: 0, selesai: 0 };
  const kualifikasi: Record<KualifikasiAtauBelum, number> = { "etik-ringan": 0, "etik-berat": 0, pidana: 0, perundungan: 0, "pelaku-anak": 0, belum: 0 };
  const eskalasi = new Map<StageId, { jumlah: number; lewatJam: number }>();
  let sebelumnya: KasusBulanan = { masuk: 0, tepat24: 0, diukur: 0 };
  let bulanan: [KasusBulanan, KasusBulanan, KasusBulanan] = [
    { masuk: 0, tepat24: 0, diukur: 0 },
    { masuk: 0, tepat24: 0, diukur: 0 },
    { masuk: 0, tepat24: 0, diukur: 0 },
  ];
  let menunggu = 0;
  const pemulihan = { korban: 0, mendapat: 0 };
  const penyelesaian = { kasus: 0, hari: 0 };
  const tahap = { tepat: 0, total: 0 };
  for (const item of list) {
    sebelumnya = tambahBulan(sebelumnya, item.sebelumnya);
    bulanan = [tambahBulan(bulanan[0], item.bulanan[0]), tambahBulan(bulanan[1], item.bulanan[1]), tambahBulan(bulanan[2], item.bulanan[2])];
    menunggu += item.menunggu;
    for (const key of Object.keys(status) as CaseStatus[]) status[key] += item.status[key];
    for (const key of Object.keys(kualifikasi) as KualifikasiAtauBelum[]) kualifikasi[key] += item.kualifikasi[key];
    for (const entry of item.eskalasi) {
      const current = eskalasi.get(entry.tahap) ?? { jumlah: 0, lewatJam: 0 };
      eskalasi.set(entry.tahap, { jumlah: current.jumlah + entry.jumlah, lewatJam: Math.max(current.lewatJam, entry.lewatJam) });
    }
    pemulihan.korban += item.pemulihan.korban;
    pemulihan.mendapat += item.pemulihan.mendapat;
    penyelesaian.kasus += item.penyelesaian.kasus;
    penyelesaian.hari += item.penyelesaian.hari;
    tahap.tepat += item.tahap.tepat;
    tahap.total += item.tahap.total;
  }
  return {
    sebelumnya,
    bulanan,
    menunggu,
    status,
    kualifikasi,
    eskalasi: [...eskalasi].map(([tahapId, entry]) => ({ tahap: tahapId, ...entry })),
    pemulihan,
    penyelesaian,
    tahap,
  };
}

export interface RingkasLaporan {
  masuk: number;
  tepat24: number;
  diukur: number;
  menunggu: number;
  /** Persen laporan ditindaklanjuti dalam 1 × 24 jam; kosong bila belum ada yang bisa dinilai */
  persen: number | null;
}

export function ringkasLaporan(kasus: RingkasanKasus): RingkasLaporan {
  const semua = [kasus.sebelumnya, ...kasus.bulanan].reduce(tambahBulan, { masuk: 0, tepat24: 0, diukur: 0 });
  return { ...semua, menunggu: kasus.menunggu, persen: semua.diukur ? (semua.tepat24 / semua.diukur) * 100 : null };
}

export function kasusWilayah(rows: PilotPesantren[]): RingkasanKasus {
  return gabungKasus(rows.map((row) => row.kasus));
}

/** Target metrik utama PRD bagian 9. */
export const TARGET_RESPONS = 95;

/* ------------------------------------------------------------------ */
/* Penyamaran kelompok kecil                                            */
/* ------------------------------------------------------------------ */

export const BATAS_SAMAR = 5;

export interface SelSamar {
  nilai: number;
  teks: string;
  /** "kecil" berarti 1–4; "pelengkap" berarti ikut disamarkan supaya sel kecil tidak bisa dihitung dari jumlahnya */
  samar: false | "kecil" | "pelengkap";
}

/** Satu hitungan: 1–4 ditulis "<5". Nol tetap ditulis, karena tidak menunjuk siapa pun. */
export function samar(nilai: number): string {
  return nilai > 0 && nilai < BATAS_SAMAR ? "<5" : formatNumber(nilai);
}

/**
 * Hitungan per kategori: 1–4 ditulis "<5". Bila hanya satu kategori yang tersamar, satu kategori terkecil
 * lainnya ikut disamarkan ("≥5"), supaya angka yang tersamar tidak bisa dihitung dari jumlahnya.
 */
export function samarkanKelompok(values: number[]): SelSamar[] {
  const cells: SelSamar[] = values.map((nilai) =>
    nilai > 0 && nilai < BATAS_SAMAR ? { nilai, teks: "<5", samar: "kecil" } : { nilai, teks: formatNumber(nilai), samar: false }
  );
  if (cells.filter((cell) => cell.samar === "kecil").length === 1) {
    let pelengkap: SelSamar | undefined;
    for (const cell of cells) {
      if (cell.samar || cell.nilai === 0) continue;
      if (!pelengkap || cell.nilai < pelengkap.nilai) pelengkap = cell;
    }
    if (pelengkap) {
      pelengkap.samar = "pelengkap";
      pelengkap.teks = "≥5";
    }
  }
  return cells;
}

/* ------------------------------------------------------------------ */
/* Indikator keberhasilan Tabel 8.1 (PR-7)                              */
/* ------------------------------------------------------------------ */

export type IndikatorId = "kebijakan" | "sdm" | "prosedur" | "pengetahuan" | "rasa-aman" | "responsivitas" | "lingkungan" | "orang-tua";

export const INDIKATOR_UTAMA: Record<IndikatorId, string> = {
  kebijakan: "Pesantren dengan kebijakan ditetapkan",
  sdm: "Personel menandatangani kode etik",
  prosedur: "Pesantren dengan Satgas terbentuk",
  pengetahuan: "Santri tahu cara dan tempat melapor",
  "rasa-aman": "Santri merasa aman di asrama",
  responsivitas: "Laporan ditindaklanjuti ≤ 1 × 24 jam",
  lingkungan: "Titik rawan yang sudah ditangani",
  "orang-tua": "Orang tua menerima kebijakan",
};

export interface NilaiIndikator {
  nilai: number | null;
  rinci: string | null;
}

/** Bagian berlalu dari akun aktif sampai suatu saat, untuk menaksir keadaan akhir bulan lalu. */
function porsi(row: PilotPesantren, at: number): number {
  const aktif = Date.parse(row.akunAktif);
  if (at >= NOW_MS) return 1;
  if (at <= aktif) return 0;
  return (at - aktif) / (NOW_MS - aktif);
}

const pct = (n: number, d: number): number | null => (d > 0 ? (n / d) * 100 : null);
const sebelum = (iso: string | undefined, at: number) => !!iso && Date.parse(iso) <= at;

/**
 * Nilai delapan indikator Tabel 8.1 pada akhir bulan pantauan. Keadaan akhir Oktober dan November
 * ditaksir dari tanggal selesai tiap langkah dan kemajuan sejak akun aktif; survei santri baru ada untuk
 * semester berjalan.
 */
export function hitungIndikator(rows: PilotPesantren[], bulan: 0 | 1 | 2): Record<IndikatorId, NilaiIndikator> {
  const at = Date.parse(BULAN_PANTAUAN[bulan].akhir);
  const aktif = rows.filter((row) => Date.parse(row.akunAktif) <= at);
  const sum = (fn: (row: PilotPesantren) => number) => aktif.reduce((total, row) => total + fn(row), 0);

  const kebijakan = pct(aktif.filter((row) => sebelum(row.kebijakanDitetapkan, at)).length, aktif.length);
  const tataTertib = pct(aktif.filter((row) => sebelum(row.langkah["tata-tertib"].selesaiAt, at)).length, aktif.length);
  const kodeEtik = pct(sum((row) => Math.round(row.kodeEtik * porsi(row, at))), sum((row) => row.personel));
  const terlatih = pct(sum((row) => Math.round(row.terlatih * porsi(row, at))), sum((row) => row.personel));
  const satgas = pct(aktif.filter((row) => sebelum(row.satgas?.skTanggal, at)).length, aktif.length);
  const kanal = pct(aktif.filter((row) => sebelum(row.langkah.kanal.selesaiAt, at) && row.kanalInternal >= 3).length, aktif.length);

  const survei = bulan === 2 ? aktif.flatMap((row) => (row.survei ? [row.survei] : [])) : [];
  const jawaban = survei.reduce((total, item) => total + item.jawaban, 0);
  const rataSurvei = (key: "tahuCaraMelapor" | "tigaOrangDewasa" | "amanAsrama" | "amanKamarMandi" | "amanMalam" | "pernahMengalami" | "pernahMenyaksikan") =>
    jawaban ? survei.reduce((total, item) => total + item[key] * item.jawaban, 0) / jawaban : null;

  const laporan = aktif.reduce(
    (total, row) => tambahBulan(total, row.kasus.bulanan[bulan]),
    { masuk: 0, tepat24: 0, diukur: 0 } as KasusBulanan
  );
  const pemulihan = aktif.reduce((total, row) => ({ korban: total.korban + row.kasus.pemulihan.korban, mendapat: total.mendapat + row.kasus.pemulihan.mendapat }), { korban: 0, mendapat: 0 });
  const penyelesaian = aktif.reduce((total, row) => ({ kasus: total.kasus + row.kasus.penyelesaian.kasus, hari: total.hari + row.kasus.penyelesaian.hari }), { kasus: 0, hari: 0 });

  const dipetakan = aktif.filter((row) => row.titikRawan);
  const titik = dipetakan.reduce((total, row) => total + (row.titikRawan?.teridentifikasi ?? 0), 0);
  const ditangani = dipetakan.reduce((total, row) => total + Math.round((row.titikRawan?.ditangani ?? 0) * porsi(row, at)), 0);
  const wali = sum((row) => row.orangTua.wali);
  const menerima = sum((row) => Math.round(row.orangTua.menerima * porsi(row, at)));

  const teksPersen = (value: number | null) => (value === null ? "—" : formatPercent(value));
  const pernah = rataSurvei("pernahMengalami");
  return {
    kebijakan: { nilai: kebijakan, rinci: `Tata tertib bebas hukuman fisik: ${teksPersen(tataTertib)}` },
    sdm: { nilai: kodeEtik, rinci: `Personel terlatih 12 bulan terakhir: ${teksPersen(terlatih)}` },
    prosedur: { nilai: satgas, rinci: `Tiga kanal internal atau lebih: ${teksPersen(kanal)}` },
    pengetahuan: {
      nilai: rataSurvei("tahuCaraMelapor"),
      rinci: jawaban ? `Dapat menyebut tiga orang dewasa yang dipercaya: ${teksPersen(rataSurvei("tigaOrangDewasa"))}` : null,
    },
    "rasa-aman": {
      nilai: rataSurvei("amanAsrama"),
      rinci: jawaban
        ? `Kamar mandi ${teksPersen(rataSurvei("amanKamarMandi"))} · malam hari ${teksPersen(rataSurvei("amanMalam"))} · pernah mengalami ${teksPersen(pernah)}, menyaksikan ${teksPersen(rataSurvei("pernahMenyaksikan"))}`
        : null,
    },
    responsivitas: {
      nilai: pct(laporan.tepat24, laporan.diukur),
      rinci: `${formatNumber(laporan.masuk)} laporan masuk · korban memperoleh pemulihan ${teksPersen(pct(pemulihan.mendapat, pemulihan.korban))}${
        penyelesaian.kasus ? ` · rata-rata selesai ${formatNumber(Math.round(penyelesaian.hari / penyelesaian.kasus))} hari` : ""
      }`,
    },
    lingkungan: {
      nilai: pct(ditangani, titik),
      rinci: `${formatNumber(dipetakan.length)} dari ${formatNumber(aktif.length)} pesantren sudah memetakan bersama santri`,
    },
    "orang-tua": { nilai: pct(menerima, wali), rinci: `dari ${formatNumber(wali)} wali santri` },
  };
}

/* ------------------------------------------------------------------ */
/* Peringatan dini (PR-6)                                               */
/* ------------------------------------------------------------------ */

export type PeringatanTone = "danger" | "severe" | "warning" | "info";

export interface Peringatan {
  id: string;
  tone: PeringatanTone;
  jenis: "eskalasi" | "kasus-berat" | "satgas" | "langkah" | "semesteran";
  judul: string;
  detail: string;
  href?: string;
  pesantrenId?: string;
}

/** Nama langkah alur di dalam kalimat peringatan, tanpa isi kasus. */
export const TAHAP_KALIMAT: Record<StageId, string> = {
  penerimaan: "pencatatan",
  pelindungan: "pelindungan segera",
  "lapor-pimpinan": "laporan kepada pimpinan",
  asesmen: "asesmen",
  rujukan: "rujukan",
  pemeriksaan: "pemeriksaan",
  "tindakan-sementara": "penonaktifan sementara",
  keputusan: "keputusan",
  pemulihan: "pemulihan",
  pelaporan: "pelaporan berjenjang",
};

const URUT_TONE: Record<PeringatanTone, number> = { danger: 0, severe: 1, warning: 2, info: 3 };

/** Akhir kalimat tanpa titik ganda, mis. sesudah gelar "S.Ag.". */
export function akhiriKalimat(teks: string): string {
  return teks.endsWith(".") ? teks : `${teks}.`;
}

/** Judul di tengah kalimat: huruf pertama kecil, singkatan seperti "Satgas PPK" tetap. */
export function awalKecil(judul: string): string {
  return judul.charAt(0).toLowerCase() + judul.slice(1);
}

export interface LaporanTertunggak {
  pesantrenId: string;
  judul: string;
  dueAt: string;
}

/**
 * Peringatan dini tanpa isi kasus: eskalasi tenggat ke Kankemenag, laporan kasus berat yang belum masuk,
 * pesantren tanpa Satgas, langkah awal lewat 30 hari, dan laporan semesteran yang belum masuk.
 * Kankemenag melihat per pesantren; Kanwil dan Ditjen melihat eskalasi kasus per kab/kota atau provinsi.
 */
export function peringatanDini(wilayah: Wilayah, tertunggak: LaporanTertunggak[]): Peringatan[] {
  const list: Peringatan[] = [];
  const perPesantren = wilayah.role === "kankemenag";
  const di = (row: PilotPesantren) => (perPesantren ? "" : ` (${row.kabko})`);

  if (perPesantren) {
    for (const row of wilayah.rows) {
      if (row.kasus.eskalasi.length === 0) continue;
      list.push({
        id: `eskalasi-${row.id}`,
        tone: "danger",
        jenis: "eskalasi",
        judul: `${row.nama}: ${row.kasus.eskalasi
          .map((item) => `${formatNumber(item.jumlah)} ${TAHAP_KALIMAT[item.tahap]} lewat lebih dari ${item.lewatJam > 72 ? "3 hari" : "1 hari"}`)
          .join(", ")}`,
        detail: "Dieskalasi ke Kankemenag. Hubungi Ketua Satgas pesantren; isi kasus tetap di pesantren.",
        href: `/pantauan/pesantren/${row.id}`,
        pesantrenId: row.id,
      });
    }
  } else {
    for (const bagian of wilayah.bagian) {
      const rows = bagian.rows.filter((row) => row.kasus.eskalasi.length > 0);
      const jumlah = rows.reduce((total, row) => total + row.kasus.eskalasi.reduce((sum, item) => sum + item.jumlah, 0), 0);
      if (!jumlah) continue;
      list.push({
        id: `eskalasi-${bagian.id}`,
        tone: "danger",
        jenis: "eskalasi",
        judul: `${bagian.nama}: ${formatNumber(jumlah)} tenggat kasus lewat dan dieskalasi ke Kankemenag`,
        detail: `Di ${formatNumber(rows.length)} pesantren. Pantau tindak lanjut Kankemenag; nama pesantren dan isi kasus tidak ditampilkan di tingkat ini.`,
      });
    }
  }

  for (const item of tertunggak) {
    const row = wilayah.rows.find((candidate) => candidate.id === item.pesantrenId);
    if (!row) continue;
    list.push({
      id: `berat-${item.pesantrenId}-${item.judul}`,
      tone: "danger",
      jenis: "kasus-berat",
      judul: `${row.nama}${di(row)}: ${awalKecil(item.judul)} ${formatDueIn(item.dueAt)}`,
      detail: "Batas 7 hari kerja sejak kualifikasi (Juknis Bab VIII C4). Ingatkan pimpinan pesantren.",
      href: "/pantauan/kasus-berat",
      pesantrenId: row.id,
    });
  }

  for (const row of wilayah.rows) {
    if (row.satgas) continue;
    const info = langkahInfo(row);
    list.push({
      id: `satgas-${row.id}`,
      tone: "severe",
      jenis: "satgas",
      judul: `${row.nama}${di(row)}: Satgas belum dibentuk`,
      detail: `Hari ke-${formatNumber(info.hariKe)} sejak akun aktif. Tanpa Satgas belum ada yang menangani laporan internal; santri tetap bisa memakai jalur langsung ke Kankemenag.`,
      href: `/pantauan/pesantren/${row.id}`,
      pesantrenId: row.id,
    });
  }

  for (const row of wilayah.rows) {
    const info = langkahInfo(row);
    if (info.state !== "lewat") continue;
    const belum = LANGKAH_AWAL.filter((step) => row.langkah[step.id].status !== "selesai").map((step) => awalKecil(step.title));
    list.push({
      id: `langkah-${row.id}`,
      tone: "warning",
      jenis: "langkah",
      judul: `${row.nama}${di(row)}: langkah awal lewat ${formatNumber(info.lewatHari)} hari`,
      detail: `${info.selesai} dari 5 langkah selesai. Belum: ${belum.join(", ")}.`,
      href: `/pantauan/pesantren/${row.id}`,
      pesantrenId: row.id,
    });
  }

  const belumKirim = wilayah.rows.filter((row) => row.semesteran.status !== "terkirim");
  if (belumKirim.length) {
    const menunggu = belumKirim.filter((row) => row.semesteran.status === "menunggu").length;
    list.push({
      id: "semesteran",
      tone: "info",
      jenis: "semesteran",
      judul: `${formatNumber(belumKirim.length)} pesantren belum mengirim laporan semesteran ${SEMESTER_BERJALAN.nama}`,
      detail: `Jatuh tempo 15 Januari 2027 (${formatDueIn(SEMESTER_BERJALAN.jatuhTempo)})${menunggu ? `; ${formatNumber(menunggu)} menunggu persetujuan pimpinan` : ""}.`,
      href: canOpen(wilayah.role, "/pantauan/laporan-semesteran") ? "/pantauan/laporan-semesteran" : undefined,
    });
  }

  return list.sort((a, b) => URUT_TONE[a.tone] - URUT_TONE[b.tone]);
}

/* ------------------------------------------------------------------ */
/* Peta                                                                 */
/* ------------------------------------------------------------------ */

export type MetrikPeta = "pilot" | "langkah" | "safeindeks" | "respons";

export const METRIK_PETA: Record<MetrikPeta, { label: string; satuan: string }> = {
  pilot: { label: "Pesantren pilot", satuan: "pesantren" },
  langkah: { label: "Langkah awal tuntas ≤ 30 hari (%)", satuan: "persen pesantren" },
  safeindeks: { label: "Rata-rata SAFEINDEKS", satuan: "skor" },
  respons: { label: "Laporan ditindaklanjuti ≤ 1 × 24 jam (%)", satuan: "persen laporan" },
};

export function dataPeta(rows: PilotPesantren[], metrik: MetrikPeta): ProvinceMapStat[] {
  return PROVINSI.flatMap((provinsi) => {
    const items = rows.filter((row) => row.provinsiKode === provinsi.kode);
    if (!items.length) return [];
    let value = items.length;
    if (metrik === "langkah") value = Math.round((ringkasLangkah(items).tepat / items.length) * 100);
    if (metrik === "safeindeks") value = rataSafeindeks(items) ?? 0;
    if (metrik === "respons") value = Math.round(ringkasLaporan(kasusWilayah(items)).persen ?? 0);
    return [{ province_code: provinsi.kode, province_name: provinsi.nama, value }];
  });
}

/* ------------------------------------------------------------------ */
/* Lain-lain                                                            */
/* ------------------------------------------------------------------ */

/** Jarak garis lurus dua titik dalam kilometer (rumus haversine). */
export function jarakKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const rad = (value: number) => (value * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export function formatJarak(km: number): string {
  return `${formatNumber(Math.round(km))} km`;
}

/** Sebutan singkat layanan rujukan untuk daftar dan laporan kasus berat. */
export const LAYANAN_SINGKAT: Record<LayananRujukanId, string> = {
  kesehatan: "Layanan kesehatan",
  uptd: "UPTD PPA",
  sapa: "SAPA 129",
  polisi: "Kepolisian (Unit PPA)",
  psikolog: "Psikolog",
  lpsk: "LPSK",
  kpai: "KPAI/KPAD",
  hukum: "Bantuan hukum",
  kemenag: "Kemenag",
};

export const SEMESTERAN_LABEL = {
  terkirim: { label: "Terkirim", tone: "success" },
  menunggu: { label: "Menunggu persetujuan pimpinan", tone: "warning" },
  belum: { label: "Belum dikirim", tone: "muted" },
} as const;

export const LANGKAH_STATE_LABEL: Record<LangkahState, { tone: "success" | "info" | "warning" | "danger" }> = {
  tepat: { tone: "success" },
  terlambat: { tone: "warning" },
  berjalan: { tone: "info" },
  lewat: { tone: "danger" },
};

/** Teks status langkah awal, mis. "Tuntas hari ke-25" atau "Lewat 15 hari". */
export function teksLangkah(info: LangkahInfo): string {
  if (info.state === "tepat" || info.state === "terlambat") return `Tuntas hari ke-${formatNumber(info.tuntasHariKe ?? 0)}`;
  if (info.state === "lewat") return `Lewat ${formatNumber(info.lewatHari)} hari`;
  return `Hari ke-${formatNumber(info.hariKe)}, sisa ${formatNumber(info.sisaHari)} hari`;
}
