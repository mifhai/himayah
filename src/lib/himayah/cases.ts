/**
 * Model kasus SAFELAPOR: register (juknis Bab VIII C1), formulir laporan awal (Lampiran 3), dan alur
 * Tabel 5.2 beserta tenggat dan eskalasinya (PRD bagian 7). Semua hitungan waktu memakai jam
 * prototipe (`demoNow`) dan kalender hari kerja pesantren.
 */
import { demoNow, MS } from "@/lib/himayah/clock";
import type {
  BentukKekerasanId,
  KualifikasiId,
  LayananRujukanId,
  PelindunganSegeraId,
  RanahPemulihanId,
} from "@/lib/himayah/juknis";
import { addWorkdays, countWorkdays, type WorkCalendar } from "@/lib/himayah/workdays";

export type ChannelId =
  | "daring"
  | "tablet"
  | "langsung"
  | "telepon"
  | "kotak"
  | "personel"
  | "telepontren"
  | "kankemenag";

export const CHANNEL_LABEL: Record<ChannelId, string> = {
  daring: "Formulir daring",
  tablet: "Tablet bersama",
  langsung: "Langsung ke petugas",
  telepon: "Telepon atau pesan Satgas",
  kotak: "Kotak pengaduan",
  personel: "Diteruskan personel",
  telepontren: "Telepontren",
  kankemenag: "Langsung ke Kankemenag",
};

/** Lampiran 3: kedudukan pelapor. */
export type PelaporKedudukan = "korban" | "saksi" | "teman" | "orang_tua" | "personel" | "lainnya";

export const PELAPOR_LABEL: Record<PelaporKedudukan, string> = {
  korban: "Korban",
  saksi: "Saksi",
  teman: "Teman korban",
  orang_tua: "Orang tua/wali",
  personel: "Personel",
  lainnya: "Lainnya",
};

/** Kedudukan terlapor. Pimpinan dan anggota Satgas mengubah jalur kasus (PRD bagian 8). */
export type TerlaporKedudukan =
  | "pimpinan"
  | "ketua_satgas"
  | "anggota_satgas"
  | "pendidik"
  | "pengasuh"
  | "tendik"
  | "pendukung"
  | "pihak_ketiga"
  | "pengurus_santri"
  | "santri"
  | "keluarga"
  | "tidak_diketahui";

export const TERLAPOR_LABEL: Record<TerlaporKedudukan, string> = {
  pimpinan: "Pimpinan pesantren",
  ketua_satgas: "Ketua Satgas",
  anggota_satgas: "Anggota Satgas",
  pendidik: "Pendidik (ustadz/ustadzah)",
  pengasuh: "Pengasuh asrama (musyrif/musyrifah)",
  tendik: "Tenaga kependidikan",
  pendukung: "Tenaga pendukung",
  pihak_ketiga: "Pihak ketiga",
  pengurus_santri: "Pengurus santri/santri senior",
  santri: "Santri",
  keluarga: "Keluarga korban",
  tidak_diketahui: "Belum diketahui",
};

export type CaseStatus = "baru" | "ditangani" | "keputusan" | "pemulihan" | "selesai";

export const CASE_STATUS_LABEL: Record<CaseStatus, string> = {
  baru: "Baru",
  ditangani: "Ditangani",
  keputusan: "Menunggu keputusan",
  pemulihan: "Pemulihan",
  selesai: "Selesai",
};

export const CASE_STATUS_TONE: Record<CaseStatus, "info" | "warning" | "severe" | "success" | "done"> = {
  baru: "severe",
  ditangani: "info",
  keputusan: "warning",
  pemulihan: "success",
  selesai: "done",
};

export type StageId =
  | "penerimaan"
  | "pelindungan"
  | "lapor-pimpinan"
  | "asesmen"
  | "rujukan"
  | "pemeriksaan"
  | "tindakan-sementara"
  | "keputusan"
  | "pemulihan"
  | "pelaporan";

export type DeadlineRule =
  | { kind: "segera" }
  /** Jam sejak laporan diterima */
  | { kind: "jam"; hours: number }
  /** Segera (24 jam) sesudah tahap lain selesai */
  | { kind: "setelah"; after: StageId }
  | { kind: "hari-kerja"; days: number; after: StageId; extendable: boolean }
  | { kind: "berkelanjutan" };

export interface CaseStageDef {
  id: StageId;
  title: string;
  shortTitle: string;
  actor: string;
  tenggat: string;
  rule: DeadlineRule;
  /** Nomor tahap di Tabel 5.2 */
  tabel52: number[];
}

/**
 * Sepuluh langkah di layar dari sebelas tahap Tabel 5.2: tahap 8 (pemanggilan) dan 9 (sanksi)
 * digabung. Satu keputusan ada di asesmen: dugaan tindak pidana wajib dirujuk ke kepolisian.
 */
export const CASE_STAGES: CaseStageDef[] = [
  { id: "penerimaan", title: "Penerimaan dan pencatatan", shortTitle: "Diterima", actor: "Penerima laporan / Satgas", tenggat: "Segera", rule: { kind: "segera" }, tabel52: [1] },
  { id: "pelindungan", title: "Pelindungan segera", shortTitle: "Pelindungan", actor: "Satgas dan pimpinan", tenggat: "1 × 24 jam", rule: { kind: "jam", hours: 24 }, tabel52: [2] },
  { id: "lapor-pimpinan", title: "Laporan kepada pimpinan", shortTitle: "Lapor pimpinan", actor: "Ketua Satgas", tenggat: "2 × 24 jam", rule: { kind: "jam", hours: 48 }, tabel52: [3] },
  { id: "asesmen", title: "Asesmen awal dan kualifikasi", shortTitle: "Asesmen", actor: "Satgas", tenggat: "3 × 24 jam", rule: { kind: "jam", hours: 72 }, tabel52: [4] },
  { id: "rujukan", title: "Rujukan layanan", shortTitle: "Rujukan", actor: "Satgas dan pimpinan", tenggat: "Segera sesudah asesmen", rule: { kind: "setelah", after: "asesmen" }, tabel52: [5] },
  { id: "pemeriksaan", title: "Pemeriksaan internal", shortTitle: "Pemeriksaan", actor: "Satgas", tenggat: "14 hari kerja, bisa diperpanjang sekali", rule: { kind: "hari-kerja", days: 14, after: "asesmen", extendable: true }, tabel52: [6] },
  { id: "tindakan-sementara", title: "Tindakan administratif sementara", shortTitle: "Penonaktifan", actor: "Pimpinan", tenggat: "Segera sesudah laporan dinilai berdasar", rule: { kind: "setelah", after: "asesmen" }, tabel52: [7] },
  { id: "keputusan", title: "Pemanggilan terlapor dan sanksi", shortTitle: "Keputusan", actor: "Pimpinan dan Satgas", tenggat: "14 hari kerja, bisa diperpanjang sekali", rule: { kind: "hari-kerja", days: 14, after: "pemeriksaan", extendable: true }, tabel52: [8, 9] },
  { id: "pemulihan", title: "Pemulihan korban", shortTitle: "Pemulihan", actor: "Satgas dan layanan rujukan", tenggat: "Sejak laporan diterima, berkelanjutan", rule: { kind: "berkelanjutan" }, tabel52: [10] },
  { id: "pelaporan", title: "Pelaporan berjenjang dan tinjauan sistem", shortTitle: "Pelaporan", actor: "Pimpinan", tenggat: "7 hari kerja sesudah keputusan", rule: { kind: "hari-kerja", days: 7, after: "keputusan", extendable: false }, tabel52: [11] },
];

export interface StageProgress {
  startedAt?: string;
  completedAt?: string;
  /** Batas baru sesudah diperpanjang satu kali */
  extendedTo?: string;
  extensionReason?: string;
  /** Tahap yang tidak diperlukan, dengan alasannya, mis. rujukan untuk pelanggaran ringan */
  skippedReason?: string;
  note?: string;
}

export type StatusHukumTahap =
  | "dilaporkan"
  | "penyelidikan"
  | "penyidikan"
  | "tersangka"
  | "terdakwa"
  | "putusan"
  | "terpidana"
  | "bebas";

export const STATUS_HUKUM_LABEL: Record<StatusHukumTahap, string> = {
  dilaporkan: "Dilaporkan ke kepolisian",
  penyelidikan: "Penyelidikan",
  penyidikan: "Penyidikan",
  tersangka: "Penetapan tersangka",
  terdakwa: "Terdakwa",
  putusan: "Putusan",
  terpidana: "Terpidana",
  bebas: "Bebas murni atau bersyarat dari lapas",
};

/** Penetapan status hukum yang wajib dilaporkan ke Kankemenag dan Kanwil dalam 7 hari (Tabel 5.2 tahap 11). */
export const STATUS_HUKUM_WAJIB_LAPOR: StatusHukumTahap[] = ["tersangka", "terdakwa", "terpidana", "bebas"];

export interface CaseRecord {
  /** Nomor kasus, dipakai di semua dokumen sebagai pengganti identitas */
  id: string;
  /** Kode lacak pelapor (LP-5) */
  kodeLacak: string;
  pesantrenId: string;
  receivedAt: string;
  channel: ChannelId;
  /** Nama dan jabatan penerima laporan, atau nama kanal untuk formulir */
  receivedBy: string;
  /** Dipindahkan dari register kertas sebelum akun pesantren aktif */
  imported?: boolean;
  anonim: boolean;
  pelapor: { kedudukan: PelaporKedudukan; nama?: string; kontak?: string };
  korban: { inisial: string; usia?: number; jenisKelamin: "L" | "P"; kelas?: string; asrama?: string };
  terlapor: { inisial: string; kedudukan: TerlaporKedudukan; personelId?: string };
  bentuk: BentukKekerasanId[];
  /** Ringkasan tersamar untuk register, tanpa identitas */
  ringkasan: string;
  /** Uraian dengan kata-kata pelapor sendiri (rahasia) */
  uraian: string;
  tempat?: string;
  waktuKejadian?: string;
  masihBerlangsung: "ya" | "tidak" | "tidak_diketahui";
  korbanLain: "ya" | "tidak" | "tidak_diketahui";
  kebutuhanMendesak?: string[];
  /** Jenis kelamin petugas yang diinginkan pelapor untuk menghubunginya (rekomendasi tinjauan PRD) */
  petugasDiinginkan?: "L" | "P";
  kualifikasi?: KualifikasiId;
  status: CaseStatus;
  stages: Partial<Record<StageId, StageProgress>>;
  pelindungan: Partial<Record<PelindunganSegeraId, { doneAt?: string; note?: string; tidakBerlaku?: string }>>;
  /** Id anggota Satgas yang ditugaskan */
  ditugaskan: string[];
  /** Anggota yang dikeluarkan karena konflik kepentingan (LP-12) */
  dikeluarkan: { memberId: string; alasan: string; at: string }[];
  /** Terlapor pimpinan: kasus tersembunyi dari pimpinan (PRD bagian 8) */
  disembunyikanDariPimpinan: boolean;
  /** Kasus juga ditangani petugas Kankemenag (LP-8) */
  diteruskanKankemenag: boolean;
  /** Kasus lain yang berkaitan, mis. terlapor yang sama */
  terkait?: string[];
  /** Laporan kasus berat ke Kankemenag dan Kanwil (LP-13, juknis Bab VIII C4) */
  laporanBerat?: { kejadianSentAt?: string; akhirSentAt?: string };
  /** Perkembangan proses hukum (juknis Bab V D2h; tahap 11 Tabel 5.2) */
  statusHukum?: { tahap: StatusHukumTahap; at: string; dilaporkanAt?: string }[];
  rujukan: { layanan: LayananRujukanId; nama: string; at: string; status: "dikirim" | "diterima" | "selesai" }[];
  pemulihan: {
    ranah: RanahPemulihanId;
    rencana: string;
    status: "direncanakan" | "berjalan" | "selesai" | "tidak_diperlukan";
    pendamping?: string;
  }[];
  /** Kehendak korban untuk keputusan yang menyangkut dirinya (PRD bagian 5) */
  kehendakKorban?: string;
  /** Penerusan oleh personel (LP-7): kapan personel mengetahui */
  personelForward?: { personelId: string; diketahuiAt: string };
  /** Pesan dua arah lewat kode lacak (rekomendasi tinjauan PRD) */
  pesan: { dari: "pelapor" | "satgas"; at: string; teks: string }[];
  closedAt?: string;
}

export type DeadlineState = "selesai" | "dilewati" | "berjalan" | "menunggu";

export interface StageDeadline {
  def: CaseStageDef;
  state: DeadlineState;
  dueAt?: string;
  doneAt?: string;
  overdue: boolean;
  dueSoon: boolean;
  extended: boolean;
  /** Mis. "hari kerja ke-5 dari 14" */
  progressNote?: string;
}

const SOON_HOURS = 6;
const SOON_WORKDAYS = 2;

function plusHours(iso: string, hours: number): string {
  return new Date(Date.parse(iso) + hours * MS.HOUR).toISOString();
}

/** Tenggat dan keadaan tiap langkah sebuah kasus. */
export function computeStages(record: CaseRecord, calendar: WorkCalendar, now: Date = demoNow()): StageDeadline[] {
  const nowMs = now.getTime();
  return CASE_STAGES.map((def) => {
    const progress = record.stages[def.id] ?? {};
    let dueAt: string | undefined;
    let progressNote: string | undefined;
    const rule = def.rule;

    if (rule.kind === "segera") dueAt = record.receivedAt;
    if (rule.kind === "jam") dueAt = plusHours(record.receivedAt, rule.hours);
    if (rule.kind === "setelah") {
      const after = record.stages[rule.after]?.completedAt;
      if (after) dueAt = plusHours(after, 24);
    }
    if (rule.kind === "hari-kerja") {
      const start = record.stages[rule.after]?.completedAt;
      if (start) {
        dueAt = progress.extendedTo ?? addWorkdays(start, rule.days, calendar);
        if (!progress.completedAt) {
          const used = countWorkdays(start, now.toISOString(), calendar);
          const total = progress.extendedTo ? rule.days * 2 : rule.days;
          progressNote = `Hari kerja ke-${Math.min(used + 1, total)} dari ${total}`;
        }
      }
    }

    let state: DeadlineState = "menunggu";
    if (progress.skippedReason) state = "dilewati";
    else if (progress.completedAt) state = "selesai";
    else if (progress.startedAt || (dueAt && rule.kind !== "segera")) state = "berjalan";
    if (def.id === "pemulihan" && !progress.completedAt) {
      state = record.pemulihan.length > 0 ? "berjalan" : "menunggu";
    }

    const open = state === "berjalan" || state === "menunggu";
    const overdue = open && !!dueAt && Date.parse(dueAt) < nowMs;
    const remaining = dueAt ? Date.parse(dueAt) - nowMs : Infinity;
    const soonLimit = rule.kind === "hari-kerja" ? SOON_WORKDAYS * MS.DAY : SOON_HOURS * MS.HOUR;
    const dueSoon = open && !overdue && remaining <= soonLimit;

    return {
      def,
      state,
      dueAt,
      doneAt: progress.completedAt,
      overdue,
      dueSoon,
      extended: !!progress.extendedTo,
      progressNote,
    };
  });
}

/** Langkah berjalan berikutnya dengan tenggat paling dekat (tanpa pemulihan yang berkelanjutan). */
export function nextDeadline(stages: StageDeadline[]): StageDeadline | undefined {
  return stages
    .filter((stage) => (stage.state === "berjalan" || stage.state === "menunggu") && stage.dueAt && stage.def.rule.kind !== "berkelanjutan")
    .sort((a, b) => Date.parse(a.dueAt!) - Date.parse(b.dueAt!))[0];
}

/** Langkah yang sedang dikerjakan: langkah terbuka pertama menurut urutan alur. */
export function currentStage(stages: StageDeadline[]): StageDeadline | undefined {
  return stages.find((stage) => stage.state === "berjalan" && stage.def.rule.kind !== "berkelanjutan")
    ?? stages.find((stage) => stage.state === "menunggu" && stage.def.rule.kind !== "berkelanjutan");
}

export type EscalationLevel = "ketua" | "pimpinan" | "kankemenag";

export const ESCALATION_LABEL: Record<EscalationLevel, string> = {
  ketua: "Pengingat ke Ketua Satgas",
  pimpinan: "Dieskalasi ke pimpinan",
  kankemenag: "Dieskalasi ke Kankemenag",
};

/**
 * Eskalasi tenggat terlewat (PRD bagian 7): Ketua Satgas, lalu pimpinan sesudah 24 jam, lalu
 * Kankemenag sesudah 72 jam. Bila terlapor pimpinan, tingkat pimpinan dilompati.
 */
export function escalationOf(stage: StageDeadline | undefined, record: CaseRecord, now: Date = demoNow()): EscalationLevel | null {
  if (!stage?.overdue || !stage.dueAt) return null;
  const late = now.getTime() - Date.parse(stage.dueAt);
  if (late > 72 * MS.HOUR) return "kankemenag";
  if (late > 24 * MS.HOUR) return record.disembunyikanDariPimpinan ? "kankemenag" : "pimpinan";
  return "ketua";
}

/** Laporan ditindaklanjuti dalam 1 × 24 jam: pelindungan segera dimulai paling lama 24 jam sesudah diterima. */
export function respondedWithin24h(record: CaseRecord): boolean | null {
  const started = record.stages.pelindungan?.startedAt ?? record.stages.pelindungan?.completedAt;
  if (!started) return null;
  return Date.parse(started) - Date.parse(record.receivedAt) <= 24 * MS.HOUR;
}

/** Personel meneruskan lebih dari 1 × 24 jam sesudah mengetahui (LP-7). */
export function forwardedLate(record: CaseRecord): boolean {
  if (!record.personelForward) return false;
  return Date.parse(record.receivedAt) - Date.parse(record.personelForward.diketahuiAt) > 24 * MS.HOUR;
}

export interface CaseObligation {
  id: string;
  title: string;
  dueAt: string;
  sentAt?: string;
  overdue: boolean;
  dasar: string;
}

/**
 * Kewajiban lapor ke Kankemenag dan Kanwil di luar langkah alur: laporan kejadian kasus berat (Bab VIII
 * C4, 7 hari kerja sejak kualifikasi) dan laporan perkembangan pidana (7 hari sesudah tiap penetapan
 * status hukum, Tabel 5.2 tahap 11).
 */
export function obligationsOf(record: CaseRecord, calendar: WorkCalendar, now: Date = demoNow()): CaseObligation[] {
  const result: CaseObligation[] = [];
  const qualifiedAt = record.stages.asesmen?.completedAt;
  const severe = record.kualifikasi === "etik-berat" || record.kualifikasi === "pidana" || record.kualifikasi === "pelaku-anak" || record.bentuk.includes("pembalasan");
  if (severe && qualifiedAt) {
    const dueAt = addWorkdays(qualifiedAt, 7, calendar);
    const sentAt = record.laporanBerat?.kejadianSentAt;
    result.push({
      id: "kejadian",
      title: "Laporan kejadian kasus berat",
      dueAt,
      sentAt,
      overdue: !sentAt && Date.parse(dueAt) < now.getTime(),
      dasar: "Juknis Bab VIII C4: 7 hari kerja",
    });
  }
  for (const step of record.statusHukum ?? []) {
    if (!STATUS_HUKUM_WAJIB_LAPOR.includes(step.tahap) && step.tahap !== "putusan") continue;
    const dueAt = plusHours(step.at, 7 * 24);
    result.push({
      id: `hukum-${step.tahap}`,
      title: `Laporan perkembangan: ${STATUS_HUKUM_LABEL[step.tahap].toLowerCase()}`,
      dueAt,
      sentAt: step.dilaporkanAt,
      overdue: !step.dilaporkanAt && Date.parse(dueAt) < now.getTime(),
      dasar: "Tabel 5.2 tahap 11: 7 hari sesudah penetapan",
    });
  }
  return result;
}

/** Status yang dilihat pelapor lewat kode lacak: tanpa rincian penanganan (juknis Bab V A8). */
export const PUBLIC_STEPS = [
  { id: "diterima", label: "Laporan diterima" },
  { id: "dilindungi", label: "Tindakan pelindungan" },
  { id: "ditangani", label: "Sedang ditangani" },
  { id: "selesai", label: "Selesai ditangani" },
] as const;

export type PublicStepId = (typeof PUBLIC_STEPS)[number]["id"];

export function publicStepOf(record: CaseRecord): PublicStepId {
  if (record.status === "selesai") return "selesai";
  if (record.stages.pelindungan?.completedAt) return "ditangani";
  if (record.stages.pelindungan?.startedAt) return "dilindungi";
  return "diterima";
}

/** Kasus berat menurut Tabel 6.1, termasuk pembalasan terhadap pelapor (Bab V E6). */
export function isSevere(record: CaseRecord): boolean {
  return (
    record.kualifikasi === "etik-berat" ||
    record.kualifikasi === "pidana" ||
    record.kualifikasi === "pelaku-anak" ||
    record.bentuk.includes("pembalasan") ||
    record.bentuk.includes("seksual")
  );
}
