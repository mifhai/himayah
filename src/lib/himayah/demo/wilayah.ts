/**
 * Data contoh sisi Kementerian Agama: pesantren pilot, angka agregat per pesantren, laporan langsung,
 * laporan kasus berat, laporan semesteran, verifikasi, Pesantren Sahabat, dan direktori rujukan wilayah.
 * Pesantren pilot HIMAYAH sama dengan pilot PRA (keputusan 8): Kabupaten Bogor 6 pesantren, Jawa Barat 18
 * di 5 kab/kota, nasional 42 di 6 provinsi.
 *
 * Angka PP Darul Hikmah tidak ditulis di sini: dihitung dari data contoh pesantren (`langkahAwalStatus`,
 * `PENILAIAN_2026`, register kasus) supaya sama dengan yang dilihat pesantrennya. Pesantren lain hanya
 * berupa angka agregat, karena Kemenag memang tidak menerima isi kasus (PRD bagian 8). Semua nama, nomor,
 * koordinat, dan angka rekaan; kemiripan dengan pesantren sungguhan tidak disengaja.
 */
import { demoAt, demoNow, DEMO_NOW_ISO, MS } from "@/lib/himayah/clock";
import {
  computeStages,
  escalationOf,
  obligationsOf,
  respondedWithin24h,
  type CaseRecord,
  type CaseStatus,
  type StageId,
  type StatusHukumTahap,
  type TerlaporKedudukan,
} from "@/lib/himayah/cases";
import { DEMO_CASES } from "@/lib/himayah/demo/cases";
import { SATGAS } from "@/lib/himayah/demo/people";
import { DEMO_PESANTREN, PESANTREN_CALENDAR } from "@/lib/himayah/demo/pesantren";
import {
  KANAL_PESANTREN,
  KEBIJAKAN,
  ORANG_TUA,
  kodeEtikProgress,
  langkahAwalStatus,
  pelatihanProgress,
  type LangkahStatus,
} from "@/lib/himayah/demo/safeguard";
import {
  PENILAIAN_2026,
  SURVEI_SEMESTER,
  scoreByDimension,
  type SafeindeksJawaban,
} from "@/lib/himayah/demo/safeindeks";
import {
  LANGKAH_AWAL,
  PELINDUNGAN_SEGERA,
  type KualifikasiId,
  type LangkahAwalId,
  type LayananRujukanId,
  type PilarId,
  type SafeindeksDimensiId,
} from "@/lib/himayah/juknis";
import type { Role } from "@/lib/himayah/roles";
import { OFFICE_CALENDAR, type WorkCalendar } from "@/lib/himayah/workdays";

/* ------------------------------------------------------------------ */
/* Wilayah                                                              */
/* ------------------------------------------------------------------ */

/** Kode provinsi Kemendagri, sama dengan peta `IndonesiaGeoMap`. */
export const PROVINSI = [
  { kode: "32", nama: "Jawa Barat" },
  { kode: "35", nama: "Jawa Timur" },
  { kode: "33", nama: "Jawa Tengah" },
  { kode: "36", nama: "Banten" },
  { kode: "11", nama: "Aceh" },
  { kode: "52", nama: "Nusa Tenggara Barat" },
] as const;

export type ProvinsiKode = (typeof PROVINSI)[number]["kode"];

export type WilayahLevel = "kabko" | "provinsi" | "nasional";

/** Cakupan akun contoh peran wilayah (`DEMO_USERS`). */
export const CAKUPAN_AKUN = {
  kankemenag: { level: "kabko", nama: "Kabupaten Bogor", kabko: "Kabupaten Bogor", provinsiKode: "32" },
  kanwil: { level: "provinsi", nama: "Jawa Barat", provinsiKode: "32" },
  ditjen: { level: "nasional", nama: "Nasional" },
} as const satisfies Partial<Record<Role, { level: WilayahLevel; nama: string; kabko?: string; provinsiKode?: ProvinsiKode }>>;

/** Bulan yang dipantau. Desember dihitung sampai "saat ini" prototipe. */
export const BULAN_PANTAUAN = [
  { id: "2026-10", label: "Oktober", singkat: "Okt", akhir: "2026-10-31T23:59:00+07:00" },
  { id: "2026-11", label: "November", singkat: "Nov", akhir: "2026-11-30T23:59:00+07:00" },
  { id: "2026-12", label: "Desember", singkat: "Des", akhir: DEMO_NOW_ISO },
] as const;

/** Laporan semesteran yang sedang berjalan (IX-5). Juknis Bab VIII C3 tidak menetapkan batas waktunya. */
export const SEMESTER_BERJALAN = {
  nama: "Ganjil 2026/2027",
  jatuhTempo: "2027-01-15T23:59:00+07:00",
} as const;

/* ------------------------------------------------------------------ */
/* Model pesantren pilot                                                */
/* ------------------------------------------------------------------ */

export interface KasusBulanan {
  masuk: number;
  /** Laporan yang pelindungan segeranya dimulai paling lama 1 × 24 jam sesudah diterima */
  tepat24: number;
  /** Laporan yang sudah bisa dinilai: sudah ditindaklanjuti, atau sudah lewat 24 jam */
  diukur: number;
}

export type KualifikasiAtauBelum = KualifikasiId | "belum";

/** Rekap kasus agregat satu pesantren, tanpa isi kasus. */
export interface RingkasanKasus {
  /** Laporan sebelum Oktober 2026, mis. register kertas yang dipindahkan */
  sebelumnya: KasusBulanan;
  /** Oktober, November, Desember */
  bulanan: [KasusBulanan, KasusBulanan, KasusBulanan];
  /** Laporan baru yang belum lewat 24 jam dan belum ditindaklanjuti */
  menunggu: number;
  status: Record<CaseStatus, number>;
  kualifikasi: Record<KualifikasiAtauBelum, number>;
  /**
   * Tenggat yang dieskalasi ke Kankemenag (lewat 72 jam, atau 24 jam bila terlapor pimpinan), per langkah,
   * dengan keterlambatan terlama
   */
  eskalasi: { tahap: StageId; jumlah: number; lewatJam: number }[];
  pemulihan: { korban: number; mendapat: number };
  penyelesaian: { kasus: number; hari: number };
  /** Langkah alur yang selesai tepat waktu dibanding semua langkah yang sudah jatuh tempo */
  tahap: { tepat: number; total: number };
}

export interface SurveiRingkas {
  jawaban: number;
  tahuCaraMelapor: number;
  tigaOrangDewasa: number;
  amanAsrama: number;
  amanKamarMandi: number;
  amanMalam: number;
  pernahMengalami: number;
  pernahMenyaksikan: number;
}

export type SemesteranStatus = "terkirim" | "menunggu" | "belum";

export type StatusPilar = "lengkap" | "sebagian" | "belum";

/** Isi baku laporan semesteran (keputusan 7): angka agregat tanpa identitas. */
export interface IsiSemesteran {
  periode: string;
  /** Disetujui pimpinan lalu dikirim */
  disetujuiAt: string;
  kualifikasi: Record<KualifikasiAtauBelum, number>;
  tahap: { tepat: number; total: number };
  rujukan: Partial<Record<LayananRujukanId, number>>;
  pemulihan: { korban: number; mendapat: number };
  pilar: Record<PilarId, StatusPilar>;
  safeindeks?: number;
  rtl: { selesai: number; total: number };
}

export interface JejakAksesRingkas {
  bukaKasus: number;
  bukaIdentitas: number;
  cetak: number;
  ubah: number;
  kirimLaporan: number;
  terakhir?: string;
  olehPeran: Partial<Record<Role, number>>;
}

export interface LangkahPesantren {
  status: LangkahStatus;
  selesaiAt?: string;
  bukti: string;
}

export interface PilotPesantren {
  id: string;
  /** Nama pendek untuk tabel, mis. "PP Al-Hidayah" */
  nama: string;
  namaLengkap: string;
  nspp: string;
  kecamatan: string;
  kabko: string;
  provinsi: string;
  provinsiKode: ProvinsiKode;
  koordinat: { lat: number; lng: number };
  santri: { putra: number; putri: number };
  liburPekanan: string;
  /** Akun HIMAYAH aktif: awal hitungan 30 hari langkah awal */
  akunAktif: string;
  /** Level PRA awal hasil impor baseline (PR-2) */
  levelAwal: number;
  langkah: Record<LangkahAwalId, LangkahPesantren>;
  satgas?: { skNomor: string; skTanggal: string; anggota: number; perempuan: number };
  kebijakanDitetapkan?: string;
  kanalInternal: number;
  personel: number;
  kodeEtik: number;
  /** Personel yang dilatih dalam 12 bulan terakhir */
  terlatih: number;
  safeindeks: { status: "dikirim" | "draf" | "belum"; skor?: Record<SafeindeksDimensiId, number>; at?: string };
  semesteran: { status: SemesteranStatus; at?: string; isi?: IsiSemesteran };
  kasus: RingkasanKasus;
  survei?: SurveiRingkas;
  titikRawan?: { teridentifikasi: number; ditangani: number };
  orangTua: { wali: number; menerima: number };
  jejakAkses: JejakAksesRingkas;
  /** Angka kasus dan jejak akses dihitung dari register contoh pesantren, bukan ditulis di sini */
  dariRegister?: boolean;
}

const DIMENSI: SafeindeksDimensiId[] = ["kebijakan", "sdm", "prosedur", "lingkungan", "partisipasi", "pemantauan"];
const URUT_LANGKAH: LangkahAwalId[] = LANGKAH_AWAL.map((step) => step.id);

/* ------------------------------------------------------------------ */
/* Rekap register kasus                                                 */
/* ------------------------------------------------------------------ */

const bulanKosong = (): KasusBulanan => ({ masuk: 0, tepat24: 0, diukur: 0 });

function statusKosong(): Record<CaseStatus, number> {
  return { baru: 0, ditangani: 0, keputusan: 0, pemulihan: 0, selesai: 0 };
}

function kualifikasiKosong(): Record<KualifikasiAtauBelum, number> {
  return { "etik-ringan": 0, "etik-berat": 0, pidana: 0, perundungan: 0, "pelaku-anak": 0, belum: 0 };
}

/** Bulan WIB sebuah saat, mis. "2026-11". */
function bulanWib(iso: string): string {
  return new Date(Date.parse(iso) + 7 * MS.HOUR).toISOString().slice(0, 7);
}

/**
 * Rekap agregat dari register kasus: jumlah per bulan, ketepatan 1 × 24 jam, status, kualifikasi,
 * eskalasi, pemulihan, dan ketepatan tenggat. Hanya angka; tidak ada isi kasus yang ikut.
 */
export function ringkasKasus(cases: CaseRecord[], calendar: WorkCalendar, now: Date = demoNow()): RingkasanKasus {
  const bulanan: [KasusBulanan, KasusBulanan, KasusBulanan] = [bulanKosong(), bulanKosong(), bulanKosong()];
  const sebelumnya = bulanKosong();
  const status = statusKosong();
  const kualifikasi = kualifikasiKosong();
  const eskalasi = new Map<StageId, { jumlah: number; lewatJam: number }>();
  let menunggu = 0;
  let korban = 0;
  let mendapat = 0;
  let selesai = 0;
  let hari = 0;
  let tepat = 0;
  let total = 0;

  for (const record of cases) {
    const month = bulanWib(record.receivedAt);
    const index = BULAN_PANTAUAN.findIndex((item) => item.id === month);
    const bucket = index === 0 ? bulanan[0] : index === 1 ? bulanan[1] : index === 2 ? bulanan[2] : month < BULAN_PANTAUAN[0].id ? sebelumnya : bulanan[2];
    bucket.masuk += 1;
    const responded = respondedWithin24h(record);
    if (responded === null) {
      if (now.getTime() - Date.parse(record.receivedAt) > 24 * MS.HOUR) bucket.diukur += 1;
      else menunggu += 1;
    } else {
      bucket.diukur += 1;
      if (responded) bucket.tepat24 += 1;
    }
    status[record.status] += 1;
    kualifikasi[record.kualifikasi ?? "belum"] += 1;

    for (const stage of computeStages(record, calendar, now)) {
      if (escalationOf(stage, record, now) === "kankemenag" && stage.dueAt) {
        const current = eskalasi.get(stage.def.id) ?? { jumlah: 0, lewatJam: 0 };
        const lewatJam = Math.floor((now.getTime() - Date.parse(stage.dueAt)) / MS.HOUR);
        eskalasi.set(stage.def.id, { jumlah: current.jumlah + 1, lewatJam: Math.max(current.lewatJam, lewatJam) });
      }
      if (!stage.dueAt || stage.def.rule.kind === "berkelanjutan") continue;
      if (stage.state === "selesai" && stage.doneAt) {
        total += 1;
        if (Date.parse(stage.doneAt) <= Date.parse(stage.dueAt)) tepat += 1;
      } else if (stage.overdue) {
        total += 1;
      }
    }

    korban += 1;
    if (record.pemulihan.some((item) => item.status !== "tidak_diperlukan")) mendapat += 1;
    if (record.closedAt) {
      selesai += 1;
      hari += (Date.parse(record.closedAt) - Date.parse(record.receivedAt)) / MS.DAY;
    }
  }

  return {
    sebelumnya,
    bulanan,
    menunggu,
    status,
    kualifikasi,
    eskalasi: [...eskalasi].map(([tahap, item]) => ({ tahap, ...item })),
    pemulihan: { korban, mendapat },
    penyelesaian: { kasus: selesai, hari: Math.round(hari) },
    tahap: { tepat, total },
  };
}

/** Ringkasan jejak akses tanpa isi kasus: jumlah per tindakan dan per peran. */
export function ringkasJejak(
  log: { at: string; actorRole: Role; caseId: string; action: "buka-kasus" | "buka-identitas" | "cetak" | "ubah" | "kirim-laporan" }[],
  caseIds: ReadonlySet<string>
): JejakAksesRingkas {
  const result: JejakAksesRingkas = { bukaKasus: 0, bukaIdentitas: 0, cetak: 0, ubah: 0, kirimLaporan: 0, olehPeran: {} };
  for (const entry of log) {
    if (!caseIds.has(entry.caseId)) continue;
    if (entry.action === "buka-kasus") result.bukaKasus += 1;
    if (entry.action === "buka-identitas") result.bukaIdentitas += 1;
    if (entry.action === "cetak") result.cetak += 1;
    if (entry.action === "ubah") result.ubah += 1;
    if (entry.action === "kirim-laporan") result.kirimLaporan += 1;
    result.olehPeran[entry.actorRole] = (result.olehPeran[entry.actorRole] ?? 0) + 1;
    if (!result.terakhir || Date.parse(entry.at) > Date.parse(result.terakhir)) result.terakhir = entry.at;
  }
  return result;
}

/* ------------------------------------------------------------------ */
/* PP Darul Hikmah: dihitung dari data contoh pesantren                 */
/* ------------------------------------------------------------------ */

function darulHikmah(): PilotPesantren {
  const status = langkahAwalStatus();
  const selesaiAt: Partial<Record<LangkahAwalId, string>> = {
    satgas: `${SATGAS.skTanggal}T10:00:00+07:00`,
    kanal: `${KANAL_PESANTREN.diverifikasi}T10:00:00+07:00`,
  };
  const langkah = Object.fromEntries(
    URUT_LANGKAH.map((id): [LangkahAwalId, LangkahPesantren] => [
      id,
      { status: status[id].status, bukti: status[id].bukti, selesaiAt: status[id].status === "selesai" ? selesaiAt[id] : undefined },
    ])
  ) as Record<LangkahAwalId, LangkahPesantren>;
  const skor = Object.fromEntries(scoreByDimension(PENILAIAN_2026.answers).map((item): [SafeindeksDimensiId, number] => [item.dimensi, item.skor])) as Record<
    SafeindeksDimensiId,
    number
  >;
  const kodeEtik = kodeEtikProgress();
  const pelatihan = pelatihanProgress();
  const satgasPerempuan = SATGAS.anggota.filter((member) => member.jenisKelamin === "P").length;

  return {
    id: DEMO_PESANTREN.id,
    nama: "PP Darul Hikmah",
    namaLengkap: DEMO_PESANTREN.nama,
    nspp: DEMO_PESANTREN.nspp,
    kecamatan: DEMO_PESANTREN.kecamatan,
    kabko: DEMO_PESANTREN.kabupaten,
    provinsi: DEMO_PESANTREN.provinsi,
    provinsiKode: "32",
    koordinat: { lat: -6.578, lng: 106.659 },
    santri: { putra: DEMO_PESANTREN.santri.putra, putri: DEMO_PESANTREN.santri.putri },
    liburPekanan: "Jumat",
    akunAktif: DEMO_PESANTREN.akunAktif,
    levelAwal: DEMO_PESANTREN.levelAwal,
    langkah,
    satgas: {
      skNomor: SATGAS.skNomor,
      skTanggal: `${SATGAS.skTanggal}T10:00:00+07:00`,
      anggota: SATGAS.anggota.length,
      perempuan: satgasPerempuan,
    },
    kebijakanDitetapkan: KEBIJAKAN.ditetapkanAt,
    kanalInternal: KANAL_PESANTREN.internal.filter((kanal) => kanal.aktif).length,
    personel: kodeEtik.total,
    kodeEtik: kodeEtik.signed,
    terlatih: pelatihan.trained,
    safeindeks: { status: PENILAIAN_2026.status === "draf" ? "draf" : "dikirim", skor },
    semesteran: { status: "belum" },
    kasus: ringkasKasus(DEMO_CASES, PESANTREN_CALENDAR),
    survei: {
      jawaban: SURVEI_SEMESTER.jawaban,
      tahuCaraMelapor: SURVEI_SEMESTER.hasil.tahuCaraMelapor,
      tigaOrangDewasa: SURVEI_SEMESTER.hasil.tigaOrangDewasa,
      amanAsrama: SURVEI_SEMESTER.hasil.amanAsrama,
      amanKamarMandi: SURVEI_SEMESTER.hasil.amanKamarMandi,
      amanMalam: SURVEI_SEMESTER.hasil.amanMalam,
      pernahMengalami: SURVEI_SEMESTER.hasil.pernahMengalami,
      pernahMenyaksikan: SURVEI_SEMESTER.hasil.pernahMenyaksikan,
    },
    orangTua: { wali: ORANG_TUA.jumlahWali, menerima: ORANG_TUA.dikonfirmasi },
    jejakAkses: { bukaKasus: 0, bukaIdentitas: 0, cetak: 0, ubah: 0, kirimLaporan: 0, olehPeran: {} },
    dariRegister: true,
  };
}

/* ------------------------------------------------------------------ */
/* Pesantren lain: ditulis ringkas, sisanya diturunkan                  */
/* ------------------------------------------------------------------ */

interface PilotSpec {
  id: string;
  nama: string;
  kec: string;
  kabko: string;
  prov: ProvinsiKode;
  nspp: string;
  lat: number;
  lng: number;
  santri: number;
  /** Tanggal akun aktif (YYYY-MM-DD) */
  aktif: string;
  level: number;
  /** Lima huruf untuk langkah a–e: S selesai, B berjalan, - belum dimulai */
  langkah: string;
  /** Tanggal kelima langkah selesai */
  tuntas?: string;
  /** Skor SAFEINDEKS keseluruhan; kosong bila belum mengisi */
  si?: number;
  /** Skor per dimensi bila ditulis tangan, mis. pesantren sampel verifikasi */
  skor?: Record<SafeindeksDimensiId, number>;
  siDraf?: boolean;
  /** Tanggal kebijakan ditetapkan (YYYY-MM-DD); bawaannya level 4 ke atas */
  kebijakan?: string;
  sem: SemesteranStatus;
  semAt?: string;
  /** Laporan masuk Oktober, November, Desember */
  lap: [number, number, number];
  /** Laporan yang ditindaklanjuti lewat dari 24 jam */
  telat?: number;
  esk?: { tahap: StageId; jumlah: number; lewatJam: number }[];
  /** Kualifikasi kasus berat yang tercatat */
  berat?: KualifikasiId[];
  libur?: string;
}

const ROMAWI = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

/** Tanggal (YYYY-MM-DD) pada jam WIB tertentu, sebagai ISO berzona. */
function pada(date: string, time = "08:00"): string {
  return `${date}T${time}:00+07:00`;
}

function tambahHari(iso: string, days: number): string {
  return new Date(Date.parse(iso) + days * MS.DAY).toISOString();
}

function singkatan(nama: string): string {
  const [awal, ...kata] = nama.replace(/'/g, "").split(/[\s-]+/);
  return `${awal === "Dayah" ? "DY" : "PP"}-${kata.map((item) => item.charAt(0).toUpperCase()).join("")}`;
}

const POLA_DIMENSI: Record<SafeindeksDimensiId, number>[] = [
  { kebijakan: 4, sdm: -4, prosedur: 14, lingkungan: -6, partisipasi: 2, pemantauan: -10 },
  { kebijakan: 8, sdm: -6, prosedur: 10, lingkungan: -2, partisipasi: -4, pemantauan: -6 },
  { kebijakan: 0, sdm: 2, prosedur: 12, lingkungan: -10, partisipasi: 4, pemantauan: -8 },
];

/** Skor per dimensi berkelipatan 10 (lima pernyataan, nilai 0, ½, atau 1) di sekitar skor keseluruhan. */
function skorDimensi(si: number, pola: number): Record<SafeindeksDimensiId, number> {
  const offsets = POLA_DIMENSI[pola % POLA_DIMENSI.length] ?? { kebijakan: 0, sdm: 0, prosedur: 0, lingkungan: 0, partisipasi: 0, pemantauan: 0 };
  return Object.fromEntries(
    DIMENSI.map((dim): [SafeindeksDimensiId, number] => [dim, Math.min(100, Math.max(0, Math.round((si + offsets[dim]) / 10) * 10))])
  ) as Record<SafeindeksDimensiId, number>;
}

const batas = (value: number) => Math.min(100, Math.max(0, Math.round(value)));

function buktiLangkah(id: LangkahAwalId, status: LangkahStatus, personel: number, kodeEtik: number, kanal: number, sk?: string): string {
  if (status === "belum") return "Belum dimulai";
  if (id === "tata-tertib") return status === "selesai" ? "Pasal yang membolehkan hukuman fisik sudah dihapus dan disahkan" : "Pasal bermasalah sedang direvisi";
  if (id === "satgas") return status === "selesai" ? `SK ${sk ?? "Satgas"}, tembusan ke Kankemenag terkirim` : "SK Satgas sedang disiapkan";
  if (id === "kanal") return status === "selesai" ? `${kanal} kanal internal terpasang di papan informasi` : "Papan informasi belum terpasang di semua lokasi";
  if (id === "kode-etik") return `${kodeEtik} dari ${personel} personel menandatangani`;
  return status === "selesai" ? "Pelatihan dasar safeguarding terlaksana" : "Pelatihan sudah dijadwalkan";
}

function kasusDariAngka(spec: PilotSpec, index: number): RingkasanKasus {
  const total = spec.lap[0] + spec.lap[1] + spec.lap[2];
  const telat = spec.telat ?? 0;
  const telatBulan = spec.lap[1] >= telat && spec.lap[1] > 0 ? 1 : spec.lap[2] >= telat ? 2 : 0;
  const bulanan = spec.lap.map((masuk, month) => ({
    masuk,
    diukur: masuk,
    tepat24: masuk - (month === telatBulan ? telat : 0),
  })) as [KasusBulanan, KasusBulanan, KasusBulanan];

  const selesai = Math.floor(total * 0.4);
  const pemulihan = total >= 3 ? 1 : 0;
  const keputusan = total >= 5 ? 1 : 0;
  const status: Record<CaseStatus, number> = {
    baru: 0,
    ditangani: total - selesai - pemulihan - keputusan,
    keputusan,
    pemulihan,
    selesai,
  };

  const kualifikasi = kualifikasiKosong();
  for (const item of spec.berat ?? []) kualifikasi[item] += 1;
  kualifikasi.belum = (spec.esk ?? []).filter((item) => item.tahap === "asesmen").reduce((sum, item) => sum + item.jumlah, 0);
  const sisa = Math.max(0, total - (spec.berat?.length ?? 0) - kualifikasi.belum);
  kualifikasi.perundungan = Math.ceil(sisa / 2);
  kualifikasi["etik-ringan"] = sisa - kualifikasi.perundungan;

  const eskalasi = spec.esk ?? [];
  const terlewat = eskalasi.reduce((sum, item) => sum + item.jumlah, 0);
  return {
    sebelumnya: bulanKosong(),
    bulanan,
    menunggu: 0,
    status,
    kualifikasi,
    eskalasi,
    pemulihan: { korban: total, mendapat: total - Math.floor(total / 4) },
    penyelesaian: { kasus: selesai, hari: selesai * (18 + (index % 9)) },
    tahap: { tepat: Math.max(0, total * 5 - telat - terlewat), total: total * 5 },
  };
}

function pilot(spec: PilotSpec, index: number): PilotPesantren {
  const aktif = pada(spec.aktif);
  const santriPutra = Math.round(spec.santri * 0.52);
  const personel = Math.round(spec.santri / 22) + 8;
  const huruf = (i: number) => spec.langkah.charAt(i);
  const statusOf = (i: number): LangkahStatus => (huruf(i) === "S" ? "selesai" : huruf(i) === "B" ? "berjalan" : "belum");
  const jumlahSelesai = URUT_LANGKAH.filter((_, i) => statusOf(i) === "selesai").length;

  const kodeEtik = statusOf(3) === "selesai" ? personel : statusOf(3) === "berjalan" ? Math.round(personel * 0.65) : 0;
  const terlatih = statusOf(4) === "selesai" ? Math.round(personel * 0.8) : statusOf(4) === "berjalan" ? Math.round(personel * 0.4) : Math.round(personel * 0.1);
  const kanalInternal = statusOf(2) === "selesai" ? (spec.level >= 4 ? 5 : 4) : statusOf(2) === "berjalan" ? 2 : 1;

  let urutSelesai = 0;
  const tanggalSelesai: Partial<Record<LangkahAwalId, string>> = {};
  for (const [i, id] of URUT_LANGKAH.entries()) {
    if (statusOf(i) !== "selesai") continue;
    urutSelesai += 1;
    tanggalSelesai[id] = spec.tuntas && urutSelesai === jumlahSelesai ? pada(spec.tuntas, "15:00") : tambahHari(aktif, 4 * urutSelesai);
  }

  const satgasAt = tanggalSelesai.satgas;
  const anggota = 5 + (index % 4);
  const satgas = satgasAt
    ? {
        skNomor: `${String(index + 3).padStart(3, "0")}/SK/${singkatan(spec.nama)}/${ROMAWI[new Date(Date.parse(satgasAt) + 7 * MS.HOUR).getUTCMonth()] ?? "XI"}/2026`,
        skTanggal: satgasAt,
        anggota,
        perempuan: Math.ceil(anggota / 2),
      }
    : undefined;

  const langkah = Object.fromEntries(
    URUT_LANGKAH.map((id, i): [LangkahAwalId, LangkahPesantren] => [
      id,
      { status: statusOf(i), selesaiAt: tanggalSelesai[id], bukti: buktiLangkah(id, statusOf(i), personel, kodeEtik, kanalInternal, satgas?.skNomor) },
    ])
  ) as Record<LangkahAwalId, LangkahPesantren>;

  const kebijakanDitetapkan = spec.kebijakan ? pada(spec.kebijakan, "10:00") : spec.level >= 4 ? tambahHari(aktif, 10) : undefined;
  const skor = spec.skor ?? (spec.si === undefined ? undefined : skorDimensi(spec.si, index));
  const safeindeks: PilotPesantren["safeindeks"] =
    spec.si === undefined
      ? { status: "belum" }
      : { status: spec.siDraf ? "draf" : "dikirim", skor, at: spec.siDraf ? undefined : spec.tuntas ? pada(spec.tuntas, "13:00") : tambahHari(aktif, 20) };
  const kasus = kasusDariAngka(spec, index);
  const total = spec.lap[0] + spec.lap[1] + spec.lap[2];
  const si = spec.si ?? 0;
  const wali = Math.round(spec.santri * 0.85);

  const semesteranAt = spec.semAt ? pada(spec.semAt, "10:00") : undefined;
  // Isi laporan baru terbaca Kemenag sesudah disetujui pimpinan dan dikirim.
  const isi: IsiSemesteran | undefined =
    spec.sem !== "terkirim"
      ? undefined
      : {
          periode: SEMESTER_BERJALAN.nama,
          disetujuiAt: semesteranAt ?? pada("2026-12-08", "10:00"),
          kualifikasi: kasus.kualifikasi,
          tahap: kasus.tahap,
          rujukan: total
            ? {
                psikolog: Math.ceil(total / 3),
                kesehatan: Math.floor(total / 3),
                ...(spec.berat?.includes("pidana") ? { polisi: 1, uptd: 1 } : {}),
              }
            : {},
          pemulihan: kasus.pemulihan,
          pilar: {
            kebijakan: kebijakanDitetapkan ? "lengkap" : "sebagian",
            sdm: kodeEtik === personel && terlatih >= personel * 0.8 ? "lengkap" : "sebagian",
            prosedur: satgas && kanalInternal >= 3 ? "lengkap" : "sebagian",
            akuntabilitas: safeindeks.status === "dikirim" ? "sebagian" : "belum",
          },
          safeindeks: skor ? Math.round(DIMENSI.reduce((sum, dim) => sum + skor[dim], 0) / DIMENSI.length) : undefined,
          rtl: { total: 6 + (index % 5), selesai: Math.round((6 + (index % 5)) * Math.min(0.9, si / 100)) },
        };

  const berat = spec.berat?.length ?? 0;
  return {
    id: spec.id,
    nama: spec.nama,
    namaLengkap: spec.nama.startsWith("PP ") ? `Pondok Pesantren ${spec.nama.slice(3)}` : spec.nama,
    nspp: spec.nspp,
    kecamatan: spec.kec,
    kabko: spec.kabko,
    provinsi: PROVINSI.find((item) => item.kode === spec.prov)?.nama ?? "",
    provinsiKode: spec.prov,
    koordinat: { lat: spec.lat, lng: spec.lng },
    santri: { putra: santriPutra, putri: spec.santri - santriPutra },
    liburPekanan: spec.libur ?? "Jumat",
    akunAktif: aktif,
    levelAwal: spec.level,
    langkah,
    satgas,
    kebijakanDitetapkan,
    kanalInternal,
    personel,
    kodeEtik,
    terlatih,
    safeindeks,
    semesteran: { status: spec.sem, at: semesteranAt, isi },
    kasus,
    survei:
      spec.si === undefined
        ? undefined
        : {
            jawaban: Math.round(spec.santri * 0.3),
            tahuCaraMelapor: batas(40 + si * 0.5),
            tigaOrangDewasa: batas(20 + si * 0.55),
            amanAsrama: batas(50 + si * 0.4),
            amanKamarMandi: batas(40 + si * 0.45),
            amanMalam: batas(38 + si * 0.47),
            pernahMengalami: batas(18 - si * 0.15),
            pernahMenyaksikan: batas(32 - si * 0.25),
          },
    titikRawan:
      spec.level >= 3
        ? { teridentifikasi: 5 + (index % 4), ditangani: Math.round((5 + (index % 4)) * Math.min(1, (spec.si ?? 50) / 100)) }
        : undefined,
    orangTua: { wali, menerima: kebijakanDitetapkan ? Math.round(wali * 0.7) : 0 },
    jejakAkses: {
      bukaKasus: total * 3,
      bukaIdentitas: total,
      cetak: Math.floor(total / 2),
      ubah: total * 2,
      kirimLaporan: berat,
      terakhir: total ? tambahHari(DEMO_NOW_ISO, -((index % 5) + 1)) : undefined,
      olehPeran: total ? { ketua_satgas: total * 3, anggota_satgas: total * 2 + Math.floor(total / 2), pimpinan: total + berat } : {},
    },
  };
}

/** Lima pesantren pilot Kabupaten Bogor selain PP Darul Hikmah. */
const BOGOR_LAIN: PilotSpec[] = [
  { id: "pp-al-hidayah", nama: "PP Al-Hidayah", kec: "Cibinong", kabko: "Kabupaten Bogor", prov: "32", nspp: "510032010211", lat: -6.481, lng: 106.854, santri: 800, aktif: "2026-10-19", level: 4, langkah: "SSSSS", tuntas: "2026-11-12", si: 78, sem: "terkirim", semAt: "2026-12-03", lap: [1, 2, 1] },
  { id: "pp-nurul-falah", nama: "PP Nurul Falah", kec: "Jonggol", kabko: "Kabupaten Bogor", prov: "32", nspp: "510032010354", lat: -6.468, lng: 107.063, santri: 160, aktif: "2026-10-26", level: 1, langkah: "B-B--", sem: "belum", lap: [0, 0, 0], libur: "Minggu" },
  {
    id: "pp-miftahul-ulum",
    nama: "PP Miftahul Ulum",
    kec: "Ciampea",
    kabko: "Kabupaten Bogor",
    prov: "32",
    nspp: "510032010298",
    lat: -6.556,
    lng: 106.7,
    santri: 320,
    aktif: "2026-11-02",
    level: 3,
    langkah: "SSSSB",
    si: 63,
    skor: { kebijakan: 70, sdm: 60, prosedur: 80, lingkungan: 60, partisipasi: 60, pemantauan: 50 },
    kebijakan: "2026-11-28",
    sem: "menunggu",
    lap: [0, 2, 1],
    telat: 1,
    esk: [{ tahap: "asesmen", jumlah: 1, lewatJam: 90 }],
  },
  { id: "pp-baitul-quran", nama: "PP Baitul Qur'an", kec: "Leuwiliang", kabko: "Kabupaten Bogor", prov: "32", nspp: "510032010402", lat: -6.574, lng: 106.622, santri: 230, aktif: "2026-11-16", level: 2, langkah: "BSSS-", si: 47, siDraf: true, sem: "belum", lap: [0, 1, 1], berat: ["etik-berat"] },
  { id: "pp-daarul-ilmi", nama: "PP Daarul Ilmi", kec: "Parung", kabko: "Kabupaten Bogor", prov: "32", nspp: "510032010133", lat: -6.421, lng: 106.733, santri: 980, aktif: "2026-10-12", level: 5, langkah: "SSSSS", tuntas: "2026-11-03", si: 88, sem: "terkirim", semAt: "2026-12-07", lap: [1, 2, 2] },
];

/** Pesantren pilot di luar Kabupaten Bogor: 12 di Jawa Barat dan 24 di lima provinsi lain. */
const LAINNYA: PilotSpec[] = [
  // Jawa Barat
  { id: "pp-riyadlul-jannah", nama: "PP Riyadlul Jannah", kec: "Manonjaya", kabko: "Kabupaten Tasikmalaya", prov: "32", nspp: "510032060118", lat: -7.35, lng: 108.31, santri: 540, aktif: "2026-10-20", level: 3, langkah: "SSSSS", tuntas: "2026-11-15", si: 72, sem: "terkirim", semAt: "2026-12-04", lap: [1, 1, 1] },
  { id: "pp-al-muttaqin", nama: "PP Al-Muttaqin", kec: "Singaparna", kabko: "Kabupaten Tasikmalaya", prov: "32", nspp: "510032060205", lat: -7.35, lng: 108.11, santri: 410, aktif: "2026-11-03", level: 2, langkah: "SSSBB", si: 55, siDraf: true, sem: "belum", lap: [0, 1, 1], telat: 1, berat: ["pidana"] },
  { id: "pp-nurul-huda-cisayong", nama: "PP Nurul Huda", kec: "Cisayong", kabko: "Kabupaten Tasikmalaya", prov: "32", nspp: "510032060317", lat: -7.27, lng: 108.16, santri: 190, aktif: "2026-11-17", level: 2, langkah: "SSB--", sem: "belum", lap: [0, 0, 1] },
  { id: "pp-bustanul-ulum", nama: "PP Bustanul Ulum", kec: "Cikatomas", kabko: "Kabupaten Tasikmalaya", prov: "32", nspp: "510032060089", lat: -7.58, lng: 108.29, santri: 620, aktif: "2026-10-27", level: 4, langkah: "SSSSS", tuntas: "2026-11-24", si: 81, sem: "terkirim", semAt: "2026-12-05", lap: [1, 2, 1] },
  { id: "pp-baitul-arqam", nama: "PP Baitul Arqam", kec: "Wanaraja", kabko: "Kabupaten Garut", prov: "32", nspp: "510032050412", lat: -7.17, lng: 107.98, santri: 210, aktif: "2026-10-28", level: 2, langkah: "B-B--", sem: "belum", lap: [0, 0, 0] },
  { id: "pp-manbaul-ulum", nama: "PP Manbaul Ulum", kec: "Kadungora", kabko: "Kabupaten Garut", prov: "32", nspp: "510032050267", lat: -7.07, lng: 107.88, santri: 360, aktif: "2026-11-10", level: 3, langkah: "SSSSB", si: 61, siDraf: true, sem: "belum", lap: [0, 1, 1], berat: ["pelaku-anak"] },
  { id: "pp-sabilul-muttaqin", nama: "PP Sabilul Muttaqin", kec: "Leles", kabko: "Kabupaten Garut", prov: "32", nspp: "510032050388", lat: -7.1, lng: 107.9, santri: 150, aktif: "2026-11-24", level: 1, langkah: "BBS--", sem: "belum", lap: [0, 0, 0] },
  { id: "pp-al-ittihad", nama: "PP Al-Ittihad", kec: "Karangtengah", kabko: "Kabupaten Cianjur", prov: "32", nspp: "510032030176", lat: -6.8, lng: 107.17, santri: 700, aktif: "2026-10-15", level: 4, langkah: "SSSSS", tuntas: "2026-11-09", si: 79, sem: "terkirim", semAt: "2026-12-02", lap: [1, 1, 1] },
  { id: "pp-raudlatul-mutaallimin", nama: "PP Raudlatul Muta'allimin", kec: "Cugenang", kabko: "Kabupaten Cianjur", prov: "32", nspp: "510032030245", lat: -6.79, lng: 107.07, santri: 280, aktif: "2026-11-05", level: 2, langkah: "SSSSB", si: 58, sem: "belum", lap: [0, 1, 1], berat: ["etik-berat"] },
  { id: "pp-hidayatul-mubtadiin", nama: "PP Hidayatul Mubtadi'in", kec: "Sukaresmi", kabko: "Kabupaten Cianjur", prov: "32", nspp: "510032030331", lat: -6.72, lng: 107.08, santri: 240, aktif: "2026-11-19", level: 3, langkah: "SSS--", sem: "belum", lap: [0, 0, 1] },
  { id: "pp-daarut-tarbiyah", nama: "PP Daarut Tarbiyah", kec: "Cibiru", kabko: "Kota Bandung", prov: "32", nspp: "510032730052", lat: -6.92, lng: 107.72, santri: 860, aktif: "2026-10-13", level: 5, langkah: "SSSSS", tuntas: "2026-11-03", si: 90, sem: "terkirim", semAt: "2026-12-06", lap: [2, 2, 2] },
  { id: "pp-al-musyawarah", nama: "PP Al-Musyawarah", kec: "Ujungberung", kabko: "Kota Bandung", prov: "32", nspp: "510032730097", lat: -6.91, lng: 107.7, santri: 430, aktif: "2026-11-06", level: 3, langkah: "SSSSS", tuntas: "2026-12-07", si: 70, sem: "menunggu", lap: [0, 2, 1], telat: 1 },
  // Jawa Timur
  { id: "pp-al-amanah", nama: "PP Al-Amanah", kec: "Diwek", kabko: "Kabupaten Jombang", prov: "35", nspp: "510035170143", lat: -7.58, lng: 112.22, santri: 690, aktif: "2026-10-14", level: 4, langkah: "SSSSS", tuntas: "2026-11-10", si: 80, sem: "terkirim", semAt: "2026-12-04", lap: [1, 2, 2] },
  { id: "pp-nurul-ulum", nama: "PP Nurul Ulum", kec: "Mojoagung", kabko: "Kabupaten Jombang", prov: "35", nspp: "510035170226", lat: -7.57, lng: 112.35, santri: 380, aktif: "2026-10-21", level: 3, langkah: "SSSSB", si: 66, sem: "menunggu", lap: [1, 1, 1] },
  { id: "pp-darul-falah", nama: "PP Darul Falah", kec: "Ngoro", kabko: "Kabupaten Jombang", prov: "35", nspp: "510035170309", lat: -7.66, lng: 112.25, santri: 260, aktif: "2026-11-12", level: 2, langkah: "SSB--", si: 50, siDraf: true, sem: "belum", lap: [0, 1, 1] },
  { id: "pp-roudlotul-jannah", nama: "PP Roudlotul Jannah", kec: "Bangil", kabko: "Kabupaten Pasuruan", prov: "35", nspp: "510035140061", lat: -7.6, lng: 112.78, santri: 940, aktif: "2026-10-12", level: 5, langkah: "SSSSS", tuntas: "2026-11-05", si: 89, sem: "terkirim", semAt: "2026-12-03", lap: [2, 3, 2], berat: ["pidana"] },
  { id: "pp-al-hasaniyah", nama: "PP Al-Hasaniyah", kec: "Pandaan", kabko: "Kabupaten Pasuruan", prov: "35", nspp: "510035140188", lat: -7.65, lng: 112.69, santri: 350, aktif: "2026-10-30", level: 3, langkah: "SSSSS", tuntas: "2026-12-01", si: 68, sem: "belum", lap: [0, 1, 1], berat: ["etik-berat"] },
  { id: "pp-mambaul-hikam", nama: "PP Mambaul Hikam", kec: "Grati", kabko: "Kabupaten Pasuruan", prov: "35", nspp: "510035140297", lat: -7.71, lng: 113.01, santri: 170, aktif: "2026-11-02", level: 1, langkah: "B-B--", sem: "belum", lap: [0, 0, 0] },
  { id: "pp-al-karimiyah", nama: "PP Al-Karimiyah", kec: "Bluto", kabko: "Kabupaten Sumenep", prov: "35", nspp: "510035290154", lat: -7.11, lng: 113.8, santri: 300, aktif: "2026-11-09", level: 2, langkah: "SSSB-", si: 52, siDraf: true, sem: "belum", lap: [0, 1, 0] },
  { id: "pp-nurul-islam", nama: "PP Nurul Islam", kec: "Kalianget", kabko: "Kabupaten Sumenep", prov: "35", nspp: "510035290071", lat: -7.05, lng: 113.92, santri: 560, aktif: "2026-10-19", level: 4, langkah: "SSSSS", tuntas: "2026-11-14", si: 77, sem: "terkirim", semAt: "2026-12-07", lap: [1, 1, 2] },
  // Jawa Tengah
  { id: "pp-al-kautsar", nama: "PP Al-Kautsar", kec: "Kaliwungu", kabko: "Kabupaten Kudus", prov: "33", nspp: "510033190112", lat: -6.79, lng: 110.81, santri: 450, aktif: "2026-10-22", level: 3, langkah: "SSSSS", tuntas: "2026-11-20", si: 71, sem: "terkirim", semAt: "2026-12-05", lap: [1, 1, 1] },
  { id: "pp-darul-quran-jekulo", nama: "PP Darul Qur'an", kec: "Jekulo", kabko: "Kabupaten Kudus", prov: "33", nspp: "510033190263", lat: -6.8, lng: 110.93, santri: 220, aktif: "2026-11-13", level: 2, langkah: "SSB-B", sem: "belum", lap: [0, 0, 1] },
  { id: "pp-al-falah-grabag", nama: "PP Al-Falah", kec: "Grabag", kabko: "Kabupaten Magelang", prov: "33", nspp: "510033080094", lat: -7.36, lng: 110.3, santri: 610, aktif: "2026-10-16", level: 4, langkah: "SSSSS", tuntas: "2026-11-12", si: 82, sem: "terkirim", semAt: "2026-12-02", lap: [1, 2, 1] },
  { id: "pp-miftahul-jannah", nama: "PP Miftahul Jannah", kec: "Mertoyudan", kabko: "Kabupaten Magelang", prov: "33", nspp: "510033080172", lat: -7.53, lng: 110.21, santri: 290, aktif: "2026-11-04", level: 2, langkah: "SSSB-", si: 57, sem: "belum", lap: [0, 1, 1], telat: 1, berat: ["etik-berat"] },
  { id: "pp-nurul-yaqin", nama: "PP Nurul Yaqin", kec: "Kragan", kabko: "Kabupaten Rembang", prov: "33", nspp: "510033170145", lat: -6.7, lng: 111.58, santri: 400, aktif: "2026-10-29", level: 3, langkah: "SSSSS", tuntas: "2026-11-25", si: 69, sem: "menunggu", lap: [0, 2, 1] },
  { id: "pp-darul-maarif", nama: "PP Darul Ma'arif", kec: "Sulang", kabko: "Kabupaten Rembang", prov: "33", nspp: "510033170238", lat: -6.79, lng: 111.38, santri: 140, aktif: "2026-11-20", level: 1, langkah: "BB---", sem: "belum", lap: [0, 0, 0] },
  // Banten
  { id: "pp-nurul-hidayah", nama: "PP Nurul Hidayah", kec: "Menes", kabko: "Kabupaten Pandeglang", prov: "36", nspp: "510036010127", lat: -6.36, lng: 105.92, santri: 470, aktif: "2026-10-26", level: 3, langkah: "SSSSS", tuntas: "2026-11-23", si: 67, sem: "terkirim", semAt: "2026-12-06", lap: [1, 1, 1] },
  { id: "pp-darul-ulum-cadasari", nama: "PP Darul Ulum", kec: "Cadasari", kabko: "Kabupaten Pandeglang", prov: "36", nspp: "510036010219", lat: -6.3, lng: 106.08, santri: 260, aktif: "2026-11-09", level: 2, langkah: "SSBB-", si: 48, siDraf: true, sem: "belum", lap: [0, 1, 1], telat: 1, berat: ["etik-berat"] },
  { id: "pp-al-muhajirin", nama: "PP Al-Muhajirin", kec: "Ciomas", kabko: "Kabupaten Serang", prov: "36", nspp: "510036040086", lat: -6.22, lng: 106.03, santri: 590, aktif: "2026-10-20", level: 4, langkah: "SSSSS", tuntas: "2026-11-17", si: 76, sem: "terkirim", semAt: "2026-12-03", lap: [1, 1, 2] },
  { id: "pp-daar-el-falah", nama: "PP Daar El-Falah", kec: "Kramatwatu", kabko: "Kabupaten Serang", prov: "36", nspp: "510036040193", lat: -6.05, lng: 106.11, santri: 230, aktif: "2026-11-16", level: 2, langkah: "SS-B-", sem: "belum", lap: [0, 0, 1] },
  // Aceh
  { id: "dayah-bustanul-huda", nama: "Dayah Bustanul Huda", kec: "Darul Imarah", kabko: "Kabupaten Aceh Besar", prov: "11", nspp: "510011060074", lat: 5.53, lng: 95.31, santri: 480, aktif: "2026-10-23", level: 3, langkah: "SSSSS", tuntas: "2026-11-21", si: 65, sem: "terkirim", semAt: "2026-12-07", lap: [0, 1, 1] },
  { id: "dayah-raudhatul-ulum", nama: "Dayah Raudhatul Ulum", kec: "Krueng Barona Jaya", kabko: "Kabupaten Aceh Besar", prov: "11", nspp: "510011060158", lat: 5.55, lng: 95.35, santri: 270, aktif: "2026-11-06", level: 2, langkah: "SSSB-", si: 53, siDraf: true, sem: "belum", lap: [0, 1, 0] },
  { id: "dayah-mambaul-ulum", nama: "Dayah Mamba'ul Ulum", kec: "Peusangan", kabko: "Kabupaten Bireuen", prov: "11", nspp: "510011110063", lat: 5.18, lng: 96.78, santri: 180, aktif: "2026-11-23", level: 1, langkah: "B-S--", sem: "belum", lap: [0, 0, 0] },
  // Nusa Tenggara Barat
  { id: "pp-nurul-wathan", nama: "PP Nurul Wathan", kec: "Selong", kabko: "Kabupaten Lombok Timur", prov: "52", nspp: "510052030131", lat: -8.65, lng: 116.53, santri: 520, aktif: "2026-10-28", level: 3, langkah: "SSSSB", si: 62, sem: "menunggu", lap: [0, 1, 1], berat: ["pidana"] },
  { id: "pp-darul-aitam", nama: "PP Darul Aitam", kec: "Pringgasela", kabko: "Kabupaten Lombok Timur", prov: "52", nspp: "510052030204", lat: -8.56, lng: 116.44, santri: 240, aktif: "2026-11-11", level: 2, langkah: "SSSB-", si: 51, siDraf: true, sem: "belum", lap: [0, 1, 1] },
  { id: "pp-al-ishlah", nama: "PP Al-Ishlah", kec: "Praya", kabko: "Kabupaten Lombok Tengah", prov: "52", nspp: "510052020088", lat: -8.71, lng: 116.27, santri: 580, aktif: "2026-10-17", level: 4, langkah: "SSSSS", tuntas: "2026-11-14", si: 78, sem: "terkirim", semAt: "2026-12-04", lap: [1, 1, 1] },
];

export const PILOT_PESANTREN: PilotPesantren[] = [
  darulHikmah(),
  ...BOGOR_LAIN.map((spec, index) => pilot(spec, index + 1)),
  ...LAINNYA.map((spec, index) => pilot(spec, index + BOGOR_LAIN.length + 1)),
];

export function pilotById(id: string): PilotPesantren | undefined {
  return PILOT_PESANTREN.find((item) => item.id === id);
}

/* ------------------------------------------------------------------ */
/* Laporan langsung ke Kankemenag (LP-8, keputusan 2)                   */
/* ------------------------------------------------------------------ */

export interface PetugasLaporanLangsung {
  id: string;
  nama: string;
  jenisKelamin: "L" | "P";
  jabatan: string;
  kontak: string;
  pelatihan?: string;
}

/** Register petugas yang ditunjuk Kankemenag Kabupaten Bogor: minimal dua, laki-laki dan perempuan. */
export const PETUGAS_LAPORAN_LANGSUNG = {
  kantor: "Kankemenag Kabupaten Bogor",
  sk: "Keputusan Kepala Kankemenag Kabupaten Bogor Nomor 418 Tahun 2026",
  skTanggal: "2026-11-04",
  /** Selama petugas belum ditunjuk, laporan langsung diteruskan ke sini (keputusan 2) */
  cadangan: "Kanwil Kemenag Provinsi Jawa Barat",
  petugas: [
    { id: "kk-1", nama: "Dra. Siti Rohmah", jenisKelamin: "P", jabatan: "Kepala Seksi PD Pontren", kontak: "pontren.bogor@kemenag.example", pelatihan: "2026-11-28" },
    { id: "kk-2", nama: "H. Dadang Kurnia, S.Ag.", jenisKelamin: "L", jabatan: "Penyusun bahan pembinaan pesantren", kontak: "dadang.k@kemenag.example", pelatihan: "2026-11-28" },
  ] satisfies PetugasLaporanLangsung[],
};

/**
 * Dua laporan langsung dari pesantren lain di Kabupaten Bogor. Nomornya nomor register Kankemenag
 * (keputusan 2: register terpisah), karena laporan ini tidak masuk register pesantren.
 */
export const LAPORAN_LANGSUNG_CONTOH: CaseRecord[] = [
  {
    id: "LL-2026-001",
    kodeLacak: "ASOKA-3906",
    pesantrenId: "pp-nurul-falah",
    receivedAt: demoAt(-5, "19:30"),
    channel: "kankemenag",
    receivedBy: "Formulir daring, pilihan kirim langsung ke Kankemenag",
    anonim: false,
    pelapor: { kedudukan: "orang_tua", nama: "Euis Nurhayati", kontak: "0857-2210-4486" },
    korban: { inisial: "S.A.", usia: 13, jenisKelamin: "P", kelas: "Kelas 7 MTs", asrama: "Asrama putri, kamar 3" },
    terlapor: { inisial: "U.H.", kedudukan: "pengasuh" },
    petugasDiinginkan: "P",
    bentuk: ["kebijakan", "psikis"],
    ringkasan: "Dugaan larangan menghubungi orang tua dan ancaman sanksi bagi santri yang mengadu.",
    uraian:
      "Anak saya cerita lewat telepon kantor bahwa santri putri tidak boleh menelepon orang tua selama sebulan kalau ketahuan mengadu, dan yang mengadu disuruh berdiri di depan teman-teman sambil dimarahi. Saya tidak melapor ke pesantren karena belum ada petugas Satgas.",
    tempat: "Asrama putri",
    waktuKejadian: "November 2026, berulang",
    masihBerlangsung: "ya",
    korbanLain: "ya",
    kualifikasi: "etik-berat",
    status: "ditangani",
    stages: {
      penerimaan: { completedAt: demoAt(-5, "19:30") },
      pelindungan: { startedAt: demoAt(-5, "21:10"), completedAt: demoAt(-4, "11:00") },
      "lapor-pimpinan": { completedAt: demoAt(-4, "13:00"), note: "Disampaikan kepada pimpinan pesantren tanpa membuka identitas pelapor." },
      asesmen: { completedAt: demoAt(-2, "14:00"), note: "Larangan berbasis aturan asrama yang berulang dan menyasar banyak santri: pelanggaran etik berat." },
      rujukan: { completedAt: demoAt(-2, "16:00") },
      "tindakan-sementara": { completedAt: demoAt(-2, "15:00"), note: "Pengasuh dibebastugaskan sementara dari asrama putri oleh pimpinan." },
      pemeriksaan: { startedAt: demoAt(-2, "14:00") },
    },
    pelindungan: {
      aman: { doneAt: demoAt(-5, "21:10"), note: "Pimpinan menjamin santri boleh menelepon orang tua; musyrifah lain mendampingi asrama putri." },
      medis: { tidakBerlaku: "Tidak ada kebutuhan medis." },
      bukti: { doneAt: demoAt(-4, "10:00"), note: "Salinan aturan asrama yang memuat larangan diamankan." },
      "orang-tua": { doneAt: demoAt(-5, "19:30"), note: "Orang tua adalah pelapor." },
      nonaktif: { doneAt: demoAt(-2, "15:00") },
      aph: { tidakBerlaku: "Bukan dugaan tindak pidana." },
    },
    ditugaskan: [],
    dikeluarkan: [],
    disembunyikanDariPimpinan: false,
    diteruskanKankemenag: true,
    rujukan: [{ layanan: "psikolog", nama: "Psikolog klinis UPTD PPA Kabupaten Bogor", at: demoAt(-2, "16:00"), status: "diterima" }],
    pemulihan: [
      { ranah: "psikologis", rencana: "Konseling oleh psikolog UPTD PPA.", status: "berjalan" },
      { ranah: "sosial", rencana: "Jadwal telepon orang tua dipulihkan dua kali sepekan untuk semua santri putri.", status: "selesai" },
    ],
    kehendakKorban: "Tetap di asrama yang sama dengan pendamping lain.",
    pesan: [
      { dari: "satgas", at: demoAt(-4, "11:30"), teks: "Laporan Ibu diterima petugas Kankemenag Kabupaten Bogor dan sedang ditangani. Identitas Ibu tidak dibuka kepada pesantren." },
    ],
  },
  {
    id: "LL-2026-003",
    kodeLacak: "SAKURA-5521",
    pesantrenId: "pp-al-hidayah",
    receivedAt: demoAt(0, "07:10"),
    channel: "daring",
    receivedBy: "Formulir daring",
    anonim: true,
    pelapor: { kedudukan: "saksi" },
    korban: { inisial: "R.F.", usia: 15, jenisKelamin: "L", kelas: "Kelas 9 MTs", asrama: "Asrama putra B" },
    terlapor: { inisial: "M.S.", kedudukan: "ketua_satgas" },
    bentuk: ["psikis"],
    ringkasan: "Dugaan penghinaan berulang terhadap santri saat pembinaan malam.",
    uraian:
      "Saya sekamar dengan R. Setiap pembinaan malam, Ustadz M. menyebut R. bodoh dan pemalas di depan semua santri sampai R. tidak mau keluar kamar. Ustadz M. itu ketua Satgas, jadi kami tidak tahu harus melapor ke siapa.",
    tempat: "Aula asrama putra",
    waktuKejadian: "Sejak awal Desember 2026",
    masihBerlangsung: "ya",
    korbanLain: "tidak_diketahui",
    status: "baru",
    stages: { penerimaan: { completedAt: demoAt(0, "07:10") } },
    pelindungan: {},
    ditugaskan: [],
    dikeluarkan: [],
    disembunyikanDariPimpinan: false,
    diteruskanKankemenag: true,
    rujukan: [],
    pemulihan: [],
    pesan: [],
  },
];

/**
 * Kalender tenggat laporan langsung: kalender pesantren bila kasusnya juga ada di register pesantren dan
 * ditangani bersama Satgas; kalender kantor bila hanya ditangani petugas Kankemenag.
 */
export function kalenderLaporanLangsung(record: CaseRecord): { calendar: WorkCalendar; label: string } {
  if (record.pesantrenId === DEMO_PESANTREN.id && record.channel !== "kankemenag") {
    return { calendar: PESANTREN_CALENDAR, label: "Hari kerja PP Darul Hikmah (libur Jumat), karena ditangani bersama Satgas pesantren" };
  }
  return { calendar: OFFICE_CALENDAR, label: "Hari kerja kantor Kankemenag (libur Sabtu dan Minggu)" };
}

/* ------------------------------------------------------------------ */
/* Laporan kasus berat (LP-13, juknis Bab VIII C4)                      */
/* ------------------------------------------------------------------ */

export type JenisLaporanBerat = "kejadian" | "perkembangan" | "akhir";

export interface KirimanLaporanBerat {
  id: string;
  jenis: JenisLaporanBerat;
  judul: string;
  dueAt: string;
  sentAt?: string;
}

/** Laporan kasus berat yang diterima Kemenag: nomor kasus dan inisial, tanpa uraian peristiwa. */
export interface KasusBeratWilayah {
  caseId: string;
  pesantrenId: string;
  /** Pengirim bila bukan pesantren, mis. laporan langsung yang ditangani Kankemenag */
  pengirim?: string;
  kualifikasi: KualifikasiId;
  korbanInisial: string;
  terlapor: { inisial: string; kedudukan: TerlaporKedudukan };
  diterimaAt: string;
  laporan: KirimanLaporanBerat[];
  tindakan: string[];
  rujukan: { layanan: LayananRujukanId; status: "dikirim" | "diterima" | "selesai" }[];
  statusHukum?: { tahap: StatusHukumTahap; at: string }[];
}

const PELINDUNGAN_JUDUL = Object.fromEntries(PELINDUNGAN_SEGERA.map((item) => [item.id, item.title])) as Record<string, string>;

/**
 * Isi laporan kasus berat dari register pesantren: hanya nomor kasus, inisial, kualifikasi, tindakan,
 * rujukan, dan status hukum (PRD bagian 3). Catatan Satgas tidak ikut karena bisa memuat rincian.
 */
export function kasusBeratDariRegister(record: CaseRecord, calendar: WorkCalendar, now: Date = demoNow()): KasusBeratWilayah | null {
  if (!record.kualifikasi) return null;
  const obligations = obligationsOf(record, calendar, now);
  if (obligations.length === 0 && !record.laporanBerat) return null;

  const laporan: KirimanLaporanBerat[] = obligations.map((item) => ({
    id: `${record.id}:${item.id}`,
    jenis: item.id === "kejadian" ? "kejadian" : "perkembangan",
    judul: item.title,
    dueAt: item.dueAt,
    sentAt: item.sentAt,
  }));
  if (record.laporanBerat?.akhirSentAt) {
    laporan.push({ id: `${record.id}:akhir`, jenis: "akhir", judul: "Laporan akhir penanganan", dueAt: record.laporanBerat.akhirSentAt, sentAt: record.laporanBerat.akhirSentAt });
  }

  const tindakan = Object.entries(record.pelindungan)
    .filter(([, value]) => !!value?.doneAt)
    .map(([id]) => PELINDUNGAN_JUDUL[id] ?? id);
  const pemeriksaan = record.stages.pemeriksaan;
  if (pemeriksaan?.completedAt) tindakan.push("Pemeriksaan internal selesai");
  else if (pemeriksaan?.startedAt) tindakan.push(pemeriksaan.extendedTo ? "Pemeriksaan internal berjalan, diperpanjang satu kali" : "Pemeriksaan internal berjalan");
  const keputusan = record.stages.keputusan;
  if (keputusan?.completedAt) tindakan.push("Keputusan dan sanksi ditetapkan");
  else if (keputusan?.startedAt) tindakan.push("Menunggu keputusan pimpinan");

  return {
    caseId: record.id,
    pesantrenId: record.pesantrenId,
    kualifikasi: record.kualifikasi,
    korbanInisial: record.korban.inisial,
    terlapor: { inisial: record.terlapor.inisial, kedudukan: record.terlapor.kedudukan },
    diterimaAt: record.receivedAt,
    laporan,
    tindakan,
    rujukan: record.rujukan.map((item) => ({ layanan: item.layanan, status: item.status })),
    statusHukum: record.statusHukum?.map((item) => ({ tahap: item.tahap, at: item.at })),
  };
}

/** Laporan kasus berat dari pesantren pilot lain (di luar register contoh PP Darul Hikmah). */
export const KASUS_BERAT_WILAYAH: KasusBeratWilayah[] = [
  {
    caseId: "K-2026-003",
    pesantrenId: "pp-baitul-quran",
    kualifikasi: "etik-berat",
    korbanInisial: "H.R.",
    terlapor: { inisial: "A.M.", kedudukan: "pengasuh" },
    diterimaAt: demoAt(-11, "16:00"),
    laporan: [{ id: "K-2026-003:kejadian", jenis: "kejadian", judul: "Laporan kejadian kasus berat", dueAt: "2026-12-09T23:59:00+07:00", sentAt: demoAt(-7, "10:30") }],
    tindakan: ["Korban aman dan terpisah dari terduga pelaku", "Kebutuhan medis mendesak dipenuhi", "Terduga pelaku dinonaktifkan dari tugas yang berhubungan dengan santri", "Pemeriksaan internal berjalan"],
    rujukan: [{ layanan: "kesehatan", status: "selesai" }],
  },
  {
    caseId: "K-2026-002",
    pesantrenId: "pp-al-muttaqin",
    kualifikasi: "pidana",
    korbanInisial: "N.A.",
    terlapor: { inisial: "R.H.", kedudukan: "pendidik" },
    diterimaAt: demoAt(-15, "09:00"),
    laporan: [{ id: "K-2026-002:kejadian", jenis: "kejadian", judul: "Laporan kejadian kasus berat", dueAt: "2026-12-05T23:59:00+07:00", sentAt: demoAt(-9, "13:00") }],
    tindakan: [
      "Korban aman dan terpisah dari terduga pelaku",
      "Kebutuhan medis mendesak dipenuhi",
      "Barang bukti diamankan",
      "Orang tua atau wali korban diberi tahu",
      "Terduga pelaku dinonaktifkan dari tugas yang berhubungan dengan santri",
      "Laporan kepada aparat penegak hukum",
    ],
    rujukan: [
      { layanan: "kesehatan", status: "selesai" },
      { layanan: "polisi", status: "diterima" },
      { layanan: "uptd", status: "diterima" },
      { layanan: "psikolog", status: "diterima" },
    ],
    statusHukum: [
      { tahap: "dilaporkan", at: demoAt(-14, "10:00") },
      { tahap: "penyidikan", at: demoAt(-6, "11:00") },
    ],
  },
  {
    caseId: "K-2026-001",
    pesantrenId: "pp-manbaul-ulum",
    kualifikasi: "pelaku-anak",
    korbanInisial: "F.S.",
    terlapor: { inisial: "3 santri", kedudukan: "santri" },
    diterimaAt: demoAt(-14, "20:00"),
    laporan: [{ id: "K-2026-001:kejadian", jenis: "kejadian", judul: "Laporan kejadian kasus berat", dueAt: "2026-12-07T23:59:00+07:00" }],
    tindakan: ["Korban aman dan terpisah dari terduga pelaku", "Kebutuhan medis mendesak dipenuhi", "Orang tua atau wali korban diberi tahu"],
    rujukan: [
      { layanan: "kesehatan", status: "selesai" },
      { layanan: "uptd", status: "dikirim" },
    ],
  },
  {
    caseId: "K-2026-004",
    pesantrenId: "pp-raudlatul-mutaallimin",
    kualifikasi: "etik-berat",
    korbanInisial: "M.I.",
    terlapor: { inisial: "S.B.", kedudukan: "pendidik" },
    diterimaAt: demoAt(-29, "10:00"),
    laporan: [
      { id: "K-2026-004:kejadian", jenis: "kejadian", judul: "Laporan kejadian kasus berat", dueAt: "2026-11-20T23:59:00+07:00", sentAt: demoAt(-21, "09:00") },
      { id: "K-2026-004:akhir", jenis: "akhir", judul: "Laporan akhir penanganan", dueAt: "2026-12-08T23:59:00+07:00", sentAt: demoAt(-5, "14:00") },
    ],
    tindakan: [
      "Korban aman dan terpisah dari terduga pelaku",
      "Terduga pelaku dinonaktifkan dari tugas yang berhubungan dengan santri",
      "Pemeriksaan internal selesai",
      "Keputusan dan sanksi ditetapkan",
    ],
    rujukan: [{ layanan: "psikolog", status: "selesai" }],
  },
  {
    caseId: "K-2026-006",
    pesantrenId: "pp-roudlotul-jannah",
    kualifikasi: "pidana",
    korbanInisial: "A.R.",
    terlapor: { inisial: "J.", kedudukan: "pihak_ketiga" },
    diterimaAt: demoAt(-20, "18:00"),
    laporan: [
      { id: "K-2026-006:kejadian", jenis: "kejadian", judul: "Laporan kejadian kasus berat", dueAt: "2026-11-30T23:59:00+07:00", sentAt: demoAt(-17, "10:00") },
      { id: "K-2026-006:hukum-tersangka", jenis: "perkembangan", judul: "Laporan perkembangan: penetapan tersangka", dueAt: demoAt(0, "14:00"), sentAt: demoAt(-5, "09:00") },
    ],
    tindakan: [
      "Korban aman dan terpisah dari terduga pelaku",
      "Kebutuhan medis mendesak dipenuhi",
      "Terduga pelaku dinonaktifkan dari tugas yang berhubungan dengan santri",
      "Laporan kepada aparat penegak hukum",
      "Pemeriksaan internal berjalan",
    ],
    rujukan: [
      { layanan: "kesehatan", status: "selesai" },
      { layanan: "polisi", status: "diterima" },
      { layanan: "uptd", status: "diterima" },
      { layanan: "hukum", status: "diterima" },
    ],
    statusHukum: [
      { tahap: "dilaporkan", at: demoAt(-19, "09:00") },
      { tahap: "penyidikan", at: demoAt(-11, "10:00") },
      { tahap: "tersangka", at: demoAt(-7, "14:00") },
    ],
  },
  {
    caseId: "K-2026-002",
    pesantrenId: "pp-al-hasaniyah",
    kualifikasi: "etik-berat",
    korbanInisial: "Z.F.",
    terlapor: { inisial: "H.M.", kedudukan: "pengasuh" },
    diterimaAt: demoAt(-12, "08:00"),
    laporan: [{ id: "K-2026-002:kejadian", jenis: "kejadian", judul: "Laporan kejadian kasus berat", dueAt: "2026-12-08T23:59:00+07:00", sentAt: demoAt(-8, "11:00") }],
    tindakan: ["Korban aman dan terpisah dari terduga pelaku", "Terduga pelaku dinonaktifkan dari tugas yang berhubungan dengan santri", "Pemeriksaan internal berjalan"],
    rujukan: [{ layanan: "psikolog", status: "diterima" }],
  },
  {
    caseId: "K-2026-001",
    pesantrenId: "pp-darul-ulum-cadasari",
    kualifikasi: "etik-berat",
    korbanInisial: "I.K.",
    terlapor: { inisial: "D.S.", kedudukan: "pendidik" },
    diterimaAt: demoAt(-9, "10:00"),
    laporan: [{ id: "K-2026-001:kejadian", jenis: "kejadian", judul: "Laporan kejadian kasus berat", dueAt: "2026-12-11T23:59:00+07:00", sentAt: demoAt(-4, "15:00") }],
    tindakan: ["Korban aman dan terpisah dari terduga pelaku", "Orang tua atau wali korban diberi tahu", "Pemeriksaan internal berjalan"],
    rujukan: [],
  },
  {
    caseId: "K-2026-003",
    pesantrenId: "pp-nurul-wathan",
    kualifikasi: "pidana",
    korbanInisial: "L.H.",
    terlapor: { inisial: "B.", kedudukan: "pendukung" },
    diterimaAt: demoAt(-18, "21:00"),
    laporan: [{ id: "K-2026-003:kejadian", jenis: "kejadian", judul: "Laporan kejadian kasus berat", dueAt: "2026-12-02T23:59:00+07:00", sentAt: demoAt(-12, "09:30") }],
    tindakan: [
      "Korban aman dan terpisah dari terduga pelaku",
      "Kebutuhan medis mendesak dipenuhi",
      "Terduga pelaku dinonaktifkan dari tugas yang berhubungan dengan santri",
      "Laporan kepada aparat penegak hukum",
    ],
    rujukan: [
      { layanan: "kesehatan", status: "selesai" },
      { layanan: "polisi", status: "diterima" },
    ],
    statusHukum: [
      { tahap: "dilaporkan", at: demoAt(-17, "10:00") },
      { tahap: "penyelidikan", at: demoAt(-10, "09:00") },
    ],
  },
  {
    caseId: "K-2026-002",
    pesantrenId: "pp-miftahul-jannah",
    kualifikasi: "etik-berat",
    korbanInisial: "Y.P.",
    terlapor: { inisial: "K.", kedudukan: "pengurus_santri" },
    diterimaAt: demoAt(-16, "13:00"),
    laporan: [{ id: "K-2026-002:kejadian", jenis: "kejadian", judul: "Laporan kejadian kasus berat", dueAt: "2026-12-04T23:59:00+07:00", sentAt: demoAt(-1, "10:00") }],
    tindakan: ["Korban aman dan terpisah dari terduga pelaku", "Orang tua atau wali korban diberi tahu", "Pemeriksaan internal berjalan"],
    rujukan: [{ layanan: "psikolog", status: "dikirim" }],
  },
];

export type StatusTelaah = "ditelaah" | "klarifikasi";

/** Keadaan telaah awal per peran: `${role}:${id pesantren}:${nomor kasus}:${jenis}`. Laporan lain belum ditelaah. */
export const TELAAH_AWAL: Record<string, { status: StatusTelaah; at: string; oleh: string; pertanyaan?: string }> = {
  "kankemenag:pp-darul-hikmah:K-2026-008:kejadian": { status: "ditelaah", at: demoAt(-19, "10:00"), oleh: "Dra. Siti Rohmah" },
  "kankemenag:pp-darul-hikmah:K-2026-009:kejadian": { status: "ditelaah", at: demoAt(-17, "09:30"), oleh: "Dra. Siti Rohmah" },
  "kankemenag:pp-darul-hikmah:K-2026-010:kejadian": {
    status: "klarifikasi",
    at: demoAt(-11, "10:00"),
    oleh: "Dra. Siti Rohmah",
    pertanyaan: "Mohon konfirmasi apakah UPTD PPA sudah mendampingi pemeriksaan korban di kepolisian.",
  },
  "kanwil:pp-darul-hikmah:K-2026-008:kejadian": { status: "ditelaah", at: demoAt(-18, "14:00"), oleh: "Drs. Bambang Hermawan" },
  "kanwil:pp-raudlatul-mutaallimin:K-2026-004:akhir": { status: "ditelaah", at: demoAt(-4, "09:00"), oleh: "Drs. Bambang Hermawan" },
  "ditjen:pp-roudlotul-jannah:K-2026-006:hukum-tersangka": { status: "ditelaah", at: demoAt(-4, "10:00"), oleh: "Dr. Arif Setiawan" },
};

/* ------------------------------------------------------------------ */
/* Verifikasi (PR-4, PR-9, PR-10; keputusan 10 dan 13)                  */
/* ------------------------------------------------------------------ */

/** Sampel SAFEINDEKS 2026 Kabupaten Bogor: minimal 20% pesantren per tahun, dipilih acak (keputusan 10). */
export const SAMPEL_SAFEINDEKS_BOGOR = {
  tahun: 2026,
  ditetapkan: demoAt(-3, "09:00"),
  oleh: "Sistem HIMAYAH, disaksikan Dra. Siti Rohmah",
  benih: "BGR-2026-1206",
  pesantren: ["pp-darul-hikmah", "pp-miftahul-ulum"],
};

/** Jawaban penilaian mandiri PP Miftahul Ulum yang menjadi sampel. Skornya sama dengan dimensinya di atas. */
export const JAWABAN_SAMPEL: Record<string, Record<string, { jawaban: SafeindeksJawaban; bukti?: string }>> = {
  "pp-miftahul-ulum": {
    "I.1": { jawaban: "sudah", bukti: "SK Kebijakan Pelindungan Santri, 28 November 2026" },
    "I.2": { jawaban: "sebagian", bukti: "Sosialisasi personel dan santri; orang tua belum" },
    "I.3": { jawaban: "sudah", bukti: "Tata tertib revisi disahkan 18 November 2026" },
    "I.4": { jawaban: "sudah", bukti: "23 dari 23 personel menandatangani" },
    "I.5": { jawaban: "belum" },
    "II.1": { jawaban: "sebagian" },
    "II.2": { jawaban: "sudah" },
    "II.3": { jawaban: "sebagian", bukti: "9 dari 23 personel terlatih dalam 12 bulan" },
    "II.4": { jawaban: "sudah" },
    "II.5": { jawaban: "belum" },
    "III.1": { jawaban: "sudah", bukti: "SK Satgas 006/SK/PP-MU/XI/2026" },
    "III.2": { jawaban: "sudah", bukti: "4 kanal internal aktif" },
    "III.3": { jawaban: "sebagian" },
    "III.4": { jawaban: "sebagian", bukti: "Memakai direktori rujukan Kankemenag Kabupaten Bogor" },
    "III.5": { jawaban: "sudah", bukti: "Register rahasia berjalan; setiap pembukaan tercatat" },
    "IV.1": { jawaban: "sudah" },
    "IV.2": { jawaban: "sebagian" },
    "IV.3": { jawaban: "sebagian", bukti: "8 titik rawan dipetakan bersama santri, 5 sudah ditangani" },
    "IV.4": { jawaban: "sudah" },
    "IV.5": { jawaban: "belum" },
    "V.1": { jawaban: "sebagian" },
    "V.2": { jawaban: "sebagian", bukti: "Survei: 55% santri dapat menyebut tiga orang dewasa" },
    "V.3": { jawaban: "sudah" },
    "V.4": { jawaban: "sudah" },
    "V.5": { jawaban: "belum" },
    "VI.1": { jawaban: "sebagian" },
    "VI.2": { jawaban: "sudah" },
    "VI.3": { jawaban: "belum", bukti: "Laporan semester ganjil menunggu persetujuan pimpinan" },
    "VI.4": { jawaban: "sebagian" },
    "VI.5": { jawaban: "sebagian" },
  },
};

export interface PutusanSampel {
  setuju: boolean;
  koreksi?: SafeindeksJawaban;
  catatan?: string;
}

/** Pemeriksaan sampel yang sudah berjalan sebelum hari ini. */
export const PUTUSAN_SAMPEL_AWAL: Record<string, Record<string, PutusanSampel>> = {
  "pp-miftahul-ulum": {
    "I.1": { setuju: true },
    "I.2": { setuju: true },
    "I.3": { setuju: true },
    "I.4": {
      setuju: false,
      koreksi: "sebagian",
      catatan: "Pengelola kantin dan sopir antar-jemput (pihak ketiga) belum menandatangani dan belum tercatat di daftar personel.",
    },
    "I.5": { setuju: true },
    "II.1": { setuju: true },
    "II.2": { setuju: true },
    "II.3": { setuju: true },
    "II.4": { setuju: true },
    "II.5": { setuju: true },
  },
};

export const TIM_PRA_BOGOR = ["H. Endang Suherman, M.Ag.", "Euis Komariah, M.Pd.", "Asep Saepudin, S.Ag."];

export type StatusVerifikasiLevel = "belum" | "sesuai" | "koreksi";

export interface VerifikasiLevel {
  status: StatusVerifikasiLevel;
  usulan?: number;
  alasan?: string;
  oleh?: string;
  at?: string;
}

/** Verifikasi level awal oleh tim PRA Kankemenag sebelum ditetapkan Ditjen lewat berita acara (keputusan 10 dan 13). */
export const VERIFIKASI_LEVEL_AWAL: Record<string, VerifikasiLevel> = Object.fromEntries(
  PILOT_PESANTREN.map((item, index): [string, VerifikasiLevel] => {
    if (item.kabko === "Kabupaten Bogor") {
      return [item.id, ["pp-al-hidayah", "pp-daarul-ilmi"].includes(item.id) ? { status: "sesuai", oleh: "Tim PRA Kankemenag Kabupaten Bogor", at: demoAt(-10, "10:00") } : { status: "belum" }];
    }
    if (item.id === "pp-al-musyawarah") {
      return [item.id, { status: "koreksi", usulan: 2, alasan: "Dokumen kebijakan dan forum santri belum ada saat penilaian PRA 2025.", oleh: "Tim PRA Kankemenag Kota Bandung", at: demoAt(-6, "13:00") }];
    }
    const belum = ["Kabupaten Aceh Besar", "Kabupaten Bireuen", "Kabupaten Rembang", "Kabupaten Garut"].includes(item.kabko) || index % 7 === 3;
    return [item.id, belum ? { status: "belum" } : { status: "sesuai", oleh: `Tim PRA Kankemenag ${item.kabko}`, at: demoAt(-8 - (index % 6), "10:00") }];
  })
);

/** Ringkasan verifikasi sampel dan kalibrasi per Kankemenag di luar Kabupaten Bogor (Bogor dihitung dari halaman). */
export interface RingkasVerifikasiKabko {
  kabko: string;
  provinsiKode: ProvinsiKode;
  sampelDipilih: number;
  sampelSelesai: number;
  pernyataan: number;
  dikoreksi: number;
  /** Kesepakatan antarverifikator pada latihan kalibrasi terakhir, persen */
  kesepakatan?: number;
}

export const VERIFIKASI_KABKO: RingkasVerifikasiKabko[] = [
  { kabko: "Kabupaten Tasikmalaya", provinsiKode: "32", sampelDipilih: 1, sampelSelesai: 1, pernyataan: 30, dikoreksi: 0, kesepakatan: 95 },
  { kabko: "Kabupaten Garut", provinsiKode: "32", sampelDipilih: 1, sampelSelesai: 0, pernyataan: 0, dikoreksi: 0 },
  { kabko: "Kabupaten Cianjur", provinsiKode: "32", sampelDipilih: 1, sampelSelesai: 1, pernyataan: 30, dikoreksi: 4, kesepakatan: 88 },
  { kabko: "Kota Bandung", provinsiKode: "32", sampelDipilih: 1, sampelSelesai: 1, pernyataan: 30, dikoreksi: 2, kesepakatan: 91 },
  { kabko: "Kabupaten Jombang", provinsiKode: "35", sampelDipilih: 1, sampelSelesai: 1, pernyataan: 30, dikoreksi: 3, kesepakatan: 86 },
  { kabko: "Kabupaten Pasuruan", provinsiKode: "35", sampelDipilih: 1, sampelSelesai: 1, pernyataan: 30, dikoreksi: 0, kesepakatan: 72 },
  { kabko: "Kabupaten Sumenep", provinsiKode: "35", sampelDipilih: 1, sampelSelesai: 0, pernyataan: 0, dikoreksi: 0 },
  { kabko: "Kabupaten Kudus", provinsiKode: "33", sampelDipilih: 1, sampelSelesai: 1, pernyataan: 30, dikoreksi: 1, kesepakatan: 90 },
  { kabko: "Kabupaten Magelang", provinsiKode: "33", sampelDipilih: 1, sampelSelesai: 1, pernyataan: 30, dikoreksi: 5, kesepakatan: 84 },
  { kabko: "Kabupaten Rembang", provinsiKode: "33", sampelDipilih: 1, sampelSelesai: 0, pernyataan: 0, dikoreksi: 0 },
  { kabko: "Kabupaten Pandeglang", provinsiKode: "36", sampelDipilih: 1, sampelSelesai: 1, pernyataan: 30, dikoreksi: 2, kesepakatan: 89 },
  { kabko: "Kabupaten Serang", provinsiKode: "36", sampelDipilih: 1, sampelSelesai: 1, pernyataan: 30, dikoreksi: 1, kesepakatan: 93 },
  { kabko: "Kabupaten Aceh Besar", provinsiKode: "11", sampelDipilih: 1, sampelSelesai: 0, pernyataan: 0, dikoreksi: 0 },
  { kabko: "Kabupaten Bireuen", provinsiKode: "11", sampelDipilih: 1, sampelSelesai: 0, pernyataan: 0, dikoreksi: 0 },
  { kabko: "Kabupaten Lombok Timur", provinsiKode: "52", sampelDipilih: 1, sampelSelesai: 1, pernyataan: 30, dikoreksi: 3, kesepakatan: 87 },
  { kabko: "Kabupaten Lombok Tengah", provinsiKode: "52", sampelDipilih: 1, sampelSelesai: 1, pernyataan: 30, dikoreksi: 0, kesepakatan: 94 },
];

/**
 * Latihan kalibrasi tim PRA Kankemenag Kabupaten Bogor (PR-9): tiga verifikator menilai contoh penilaian
 * yang sama, lalu tiap nilai dibandingkan dengan kunci dari pelatihan verifikator Ditjen.
 */
export const KALIBRASI_BOGOR = {
  sesi: "Latihan kalibrasi 1",
  tanggal: "2026-11-26",
  bahan: "Contoh penilaian anonim berisi 30 pernyataan dari pelatihan verifikator Ditjen",
  verifikator: [
    { nama: "H. Endang Suherman, M.Ag.", selisih: { kebijakan: 0, sdm: 1, prosedur: 0, lingkungan: 1, partisipasi: 0, pemantauan: 0 } },
    { nama: "Euis Komariah, M.Pd.", selisih: { kebijakan: 1, sdm: 0, prosedur: 1, lingkungan: 1, partisipasi: 0, pemantauan: 1 } },
    { nama: "Asep Saepudin, S.Ag.", selisih: { kebijakan: 2, sdm: 1, prosedur: 0, lingkungan: 2, partisipasi: 2, pemantauan: 2 } },
  ] satisfies { nama: string; selisih: Record<SafeindeksDimensiId, number> }[],
};

export type TujuanVisitasi = "sampel-safeindeks" | "level-awal" | "pembinaan";

export interface Visitasi {
  id: string;
  pesantrenId: string;
  tanggal: string;
  tujuan: TujuanVisitasi;
  tim: string[];
  status: "terjadwal" | "selesai";
  catatan?: string;
  /** Stempel waktu dan lokasi saat catatan disimpan di lokasi (PR-10) */
  stempel?: { at: string; lat: number; lng: number; akurasiM: number; jarakM: number };
}

export const VISITASI: Visitasi[] = [
  {
    id: "v-01",
    pesantrenId: "pp-miftahul-ulum",
    tanggal: "2026-12-03",
    tujuan: "sampel-safeindeks",
    tim: ["H. Endang Suherman, M.Ag.", "Euis Komariah, M.Pd."],
    status: "selesai",
    catatan: "Bukti dimensi Kebijakan dan SDM diperiksa bersama operator dan Ketua Satgas. Dua pihak ketiga belum masuk daftar personel; pemeriksaan dimensi lain dilanjutkan dari berkas.",
    stempel: { at: "2026-12-03T10:14:00+07:00", lat: -6.5563, lng: 106.7011, akurasiM: 12, jarakM: 85 },
  },
  { id: "v-02", pesantrenId: "pp-nurul-falah", tanggal: "2026-12-11", tujuan: "pembinaan", tim: ["Dra. Siti Rohmah", "Asep Saepudin, S.Ag."], status: "terjadwal" },
  { id: "v-03", pesantrenId: "pp-darul-hikmah", tanggal: "2026-12-16", tujuan: "sampel-safeindeks", tim: ["H. Endang Suherman, M.Ag.", "Euis Komariah, M.Pd."], status: "terjadwal" },
  {
    id: "v-04",
    pesantrenId: "pp-riyadlul-jannah",
    tanggal: "2026-11-27",
    tujuan: "sampel-safeindeks",
    tim: ["Tim PRA Kankemenag Kabupaten Tasikmalaya"],
    status: "selesai",
    catatan: "Seluruh bukti sesuai dengan jawaban pesantren.",
    stempel: { at: "2026-11-27T09:40:00+07:00", lat: -7.3504, lng: 108.3121, akurasiM: 15, jarakM: 60 },
  },
  {
    id: "v-05",
    pesantrenId: "pp-al-ittihad",
    tanggal: "2026-12-01",
    tujuan: "level-awal",
    tim: ["Tim PRA Kankemenag Kabupaten Cianjur"],
    status: "selesai",
    catatan: "Level awal 4 sesuai dokumen penilaian PRA 2025.",
    stempel: { at: "2026-12-01T13:05:00+07:00", lat: -6.8012, lng: 107.1689, akurasiM: 10, jarakM: 140 },
  },
  { id: "v-06", pesantrenId: "pp-baitul-arqam", tanggal: "2026-12-10", tujuan: "pembinaan", tim: ["Tim PRA Kankemenag Kabupaten Garut"], status: "terjadwal" },
  {
    id: "v-07",
    pesantrenId: "pp-al-amanah",
    tanggal: "2026-11-30",
    tujuan: "sampel-safeindeks",
    tim: ["Tim PRA Kankemenag Kabupaten Jombang"],
    status: "selesai",
    catatan: "Tiga jawaban dikoreksi menjadi Sebagian.",
    stempel: { at: "2026-11-30T10:20:00+07:00", lat: -7.5807, lng: 112.2218, akurasiM: 18, jarakM: 95 },
  },
  {
    id: "v-08",
    pesantrenId: "pp-nurul-wathan",
    tanggal: "2026-12-02",
    tujuan: "sampel-safeindeks",
    tim: ["Tim PRA Kankemenag Kabupaten Lombok Timur"],
    status: "selesai",
    catatan: "Pemeriksaan dilakukan dari kantor; lokasi di luar radius pesantren.",
    stempel: { at: "2026-12-02T15:30:00+07:00", lat: -8.6511, lng: 116.5402, akurasiM: 30, jarakM: 1350 },
  },
  { id: "v-09", pesantrenId: "dayah-bustanul-huda", tanggal: "2026-12-14", tujuan: "level-awal", tim: ["Tim PRA Kankemenag Kabupaten Aceh Besar"], status: "terjadwal" },
];

/** Radius dari titik pesantren yang dianggap "di lokasi" untuk stempel visitasi. */
export const RADIUS_VISITASI_M = 500;

/* ------------------------------------------------------------------ */
/* Pesantren Sahabat (PR-8)                                             */
/* ------------------------------------------------------------------ */

export interface PasanganSahabat {
  id: string;
  pendampingId: string;
  didampingiId: string;
  status: "diusulkan" | "berjalan" | "selesai";
  diusulkanAt: string;
  mulai?: string;
  kegiatan: { tanggal: string; judul: string }[];
}

export const PASANGAN_SAHABAT: PasanganSahabat[] = [
  {
    id: "ps-01",
    pendampingId: "pp-daarul-ilmi",
    didampingiId: "pp-darul-hikmah",
    status: "berjalan",
    diusulkanAt: "2026-11-20T10:00:00+07:00",
    mulai: "2026-11-25",
    kegiatan: [
      { tanggal: "2026-11-28", judul: "Berbagi templat kebijakan dan contoh SK Satgas" },
      { tanggal: "2026-12-05", judul: "Pendampingan tinjauan tata tertib bersama pengurus asrama" },
    ],
  },
  { id: "ps-02", pendampingId: "pp-al-hidayah", didampingiId: "pp-nurul-falah", status: "diusulkan", diusulkanAt: "2026-12-04T09:00:00+07:00", kegiatan: [] },
  {
    id: "ps-03",
    pendampingId: "pp-bustanul-ulum",
    didampingiId: "pp-al-muttaqin",
    status: "berjalan",
    diusulkanAt: "2026-11-18T10:00:00+07:00",
    mulai: "2026-11-22",
    kegiatan: [{ tanggal: "2026-11-29", judul: "Pelatihan bersama musyrif dan musyrifah" }],
  },
  {
    id: "ps-04",
    pendampingId: "pp-al-ittihad",
    didampingiId: "pp-raudlatul-mutaallimin",
    status: "berjalan",
    diusulkanAt: "2026-11-16T10:00:00+07:00",
    mulai: "2026-11-20",
    kegiatan: [{ tanggal: "2026-11-27", judul: "Kunjungan belajar papan informasi kanal pengaduan" }],
  },
  { id: "ps-05", pendampingId: "pp-daarut-tarbiyah", didampingiId: "pp-sabilul-muttaqin", status: "diusulkan", diusulkanAt: "2026-12-07T10:00:00+07:00", kegiatan: [] },
  {
    id: "ps-06",
    pendampingId: "pp-al-amanah",
    didampingiId: "pp-darul-falah",
    status: "berjalan",
    diusulkanAt: "2026-11-21T10:00:00+07:00",
    mulai: "2026-11-26",
    kegiatan: [{ tanggal: "2026-12-03", judul: "Pendampingan pengisian SAFEINDEKS" }],
  },
  { id: "ps-07", pendampingId: "pp-roudlotul-jannah", didampingiId: "pp-mambaul-hikam", status: "diusulkan", diusulkanAt: "2026-12-02T10:00:00+07:00", kegiatan: [] },
  {
    id: "ps-08",
    pendampingId: "pp-nurul-islam",
    didampingiId: "pp-al-karimiyah",
    status: "berjalan",
    diusulkanAt: "2026-11-23T10:00:00+07:00",
    mulai: "2026-11-28",
    kegiatan: [{ tanggal: "2026-12-06", judul: "Berbagi materi pendisiplinan positif" }],
  },
  {
    id: "ps-09",
    pendampingId: "pp-al-falah-grabag",
    didampingiId: "pp-miftahul-jannah",
    status: "berjalan",
    diusulkanAt: "2026-11-19T10:00:00+07:00",
    mulai: "2026-11-24",
    kegiatan: [{ tanggal: "2026-12-01", judul: "Pendampingan penyusunan kebijakan" }],
  },
  { id: "ps-10", pendampingId: "pp-al-muhajirin", didampingiId: "pp-daar-el-falah", status: "diusulkan", diusulkanAt: "2026-12-05T10:00:00+07:00", kegiatan: [] },
  {
    id: "ps-11",
    pendampingId: "pp-al-ishlah",
    didampingiId: "pp-darul-aitam",
    status: "berjalan",
    diusulkanAt: "2026-11-20T10:00:00+07:00",
    mulai: "2026-11-25",
    kegiatan: [{ tanggal: "2026-12-02", judul: "Kunjungan belajar register kasus dan kanal" }],
  },
];

/** Satu pesantren pendamping mendampingi paling banyak dua pesantren sekaligus (usulan prototipe). */
export const KAPASITAS_PENDAMPING = 2;

/* ------------------------------------------------------------------ */
/* Direktori rujukan wilayah (keputusan 4)                              */
/* ------------------------------------------------------------------ */

export interface LayananWilayah {
  id: string;
  layanan: LayananRujukanId;
  nama: string;
  alamat: string;
  telepon: string;
  penghubung?: string;
  jam: string;
  /** Bagian dari Jaringan Gernas RANA, jaringan layanan rujukan SAFEMITRA (keputusan 4) */
  gernasRana: boolean;
  cakupan: "kabupaten" | "nasional";
  /** Tanggal terakhir diverifikasi (YYYY-MM-DD) */
  diverifikasi: string;
  diverifikasiOleh?: string;
}

export const DIREKTORI_RUJUKAN_BOGOR: LayananWilayah[] = [
  { id: "r-01", layanan: "uptd", nama: "UPTD PPA Kabupaten Bogor", alamat: "Cibinong", telepon: "0251-865-3120", penghubung: "Rina Agustina (konselor penghubung)", jam: "Senin–Jumat 08.00–16.00; di luar jam lewat SAPA 129", gernasRana: true, cakupan: "kabupaten", diverifikasi: "2026-11-26", diverifikasiOleh: "Dra. Siti Rohmah" },
  { id: "r-02", layanan: "polisi", nama: "Unit PPA Satreskrim Polres Bogor", alamat: "Cibinong", telepon: "0251-865-1110", penghubung: "Piket Unit PPA", jam: "24 jam; darurat 110", gernasRana: true, cakupan: "kabupaten", diverifikasi: "2026-11-26", diverifikasiOleh: "Dra. Siti Rohmah" },
  { id: "r-03", layanan: "kesehatan", nama: "RSUD Leuwiliang", alamat: "Leuwiliang", telepon: "0251-864-0110", penghubung: "Pusat pelayanan terpadu IGD", jam: "24 jam", gernasRana: true, cakupan: "kabupaten", diverifikasi: "2026-11-26", diverifikasiOleh: "Dra. Siti Rohmah" },
  { id: "r-04", layanan: "kesehatan", nama: "RSUD Cibinong", alamat: "Cibinong", telepon: "0251-865-2240", jam: "24 jam", gernasRana: false, cakupan: "kabupaten", diverifikasi: "2026-05-28", diverifikasiOleh: "H. Dadang Kurnia, S.Ag." },
  { id: "r-05", layanan: "kesehatan", nama: "Puskesmas Cibungbulang", alamat: "Cibungbulang", telepon: "0251-864-7713", penghubung: "dr. Rahmat Hidayat", jam: "Senin–Sabtu 07.30–14.00; IGD 24 jam", gernasRana: true, cakupan: "kabupaten", diverifikasi: "2026-11-26", diverifikasiOleh: "Dra. Siti Rohmah" },
  { id: "r-06", layanan: "psikolog", nama: "Psikolog klinis UPTD PPA Kabupaten Bogor", alamat: "Cibinong", telepon: "0251-865-3121", penghubung: "Koordinator layanan psikologi", jam: "Senin–Jumat dengan janji temu", gernasRana: true, cakupan: "kabupaten", diverifikasi: "2026-11-26", diverifikasiOleh: "Dra. Siti Rohmah" },
  { id: "r-07", layanan: "hukum", nama: "Pos Bantuan Hukum Pengadilan Negeri Cibinong", alamat: "Cibinong", telepon: "0251-865-0921", jam: "Senin–Jumat 08.00–15.00", gernasRana: false, cakupan: "kabupaten", diverifikasi: "2026-05-20", diverifikasiOleh: "H. Dadang Kurnia, S.Ag." },
  { id: "r-08", layanan: "kpai", nama: "Komisi Perlindungan Anak Daerah Kabupaten Bogor", alamat: "Cibinong", telepon: "0251-865-4415", jam: "Senin–Jumat 08.00–16.00", gernasRana: true, cakupan: "kabupaten", diverifikasi: "2025-11-14", diverifikasiOleh: "H. Dadang Kurnia, S.Ag." },
  { id: "r-09", layanan: "sapa", nama: "Layanan SAPA 129 Kemen PPPA", alamat: "Layanan nasional", telepon: "129", jam: "24 jam, gratis", gernasRana: false, cakupan: "nasional", diverifikasi: "2026-11-26", diverifikasiOleh: "Dra. Siti Rohmah" },
  { id: "r-10", layanan: "kemenag", nama: "Petugas laporan langsung Kankemenag Kabupaten Bogor", alamat: "Cibinong", telepon: "0251-865-7781", penghubung: "Dra. Siti Rohmah; H. Dadang Kurnia, S.Ag.", jam: "Senin–Jumat 07.30–16.00; formulir daring 24 jam", gernasRana: false, cakupan: "kabupaten", diverifikasi: "2026-11-26", diverifikasiOleh: "Dra. Siti Rohmah" },
];

/** Batas umur verifikasi kontak: III.4 SAFEINDEKS meminta daftar yang diperbarui dalam satu tahun. */
export const VERIFIKASI_RUJUKAN = { perhatianHari: 180, kedaluwarsaHari: 365 } as const;
