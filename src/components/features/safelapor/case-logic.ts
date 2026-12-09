/**
 * Logika bersama halaman SAFELAPOR: data tambahan kasus, status turunan, wewenang per peran, pemetaan
 * kedudukan terlapor ke Tabel 6.3, dan pembantu tanggal WIB untuk formulir. Tanpa komponen.
 */
import { useSyncExternalStore } from "react";
import type { CurrentUser } from "@/lib/auth/current-user";
import { DEMO_NOW_ISO, MS } from "@/lib/himayah/clock";
import {
  CASE_STAGES,
  respondedWithin24h,
  type CaseRecord,
  type CaseStatus,
  type StageDeadline,
  type StageId,
  type StageProgress,
  type TerlaporKedudukan,
} from "@/lib/himayah/cases";
import { logAccess, updateCase } from "@/lib/himayah/demo-store";
import { satgasMemberById } from "@/lib/himayah/demo/people";
import { SEED_CASE_EXTRAS, type CaseExtras, type KronologiEntry } from "@/lib/himayah/demo/safelapor";
import { KUALIFIKASI, SANKSI, type KualifikasiId } from "@/lib/himayah/juknis";
import type { Role } from "@/lib/himayah/roles";
import { writeSessionState } from "@/lib/session-state";

/**
 * Batas panjang isian SAFELAPOR. `TEXT_LIMITS` belum punya kunci kolom kasus; angka ini dipindah ke sana
 * begitu skema database kasus ditetapkan.
 */
export const LIMITS = {
  uraian: 5000,
  catatan: 1000,
  alasan: 500,
  singkat: 160,
  pesan: 1000,
} as const;

const noopSubscribe = () => () => {};

/**
 * Halaman kasus baru digambar sesudah hidrasi: server tidak tahu peran yang sedang dipakai, jadi isi kasus
 * tidak boleh ikut tergambar di HTML server dan tidak boleh berkedip dengan peran yang salah.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

/** Asal alamat aplikasi di browser, untuk tautan dan kode QR formulir daring. Kosong di server. */
export function useOrigin(): string {
  return useSyncExternalStore(noopSubscribe, () => window.location.origin, () => "");
}

export type CaseWithExtras = CaseRecord & CaseExtras;

/** Data tambahan kasus: yang disimpan selama demo menimpa data contoh awal per bidang. */
export function extrasOf(record: CaseRecord): CaseExtras & { kronologi: KronologiEntry[] } {
  const seed = SEED_CASE_EXTRAS[record.id] ?? {};
  const stored = record as CaseWithExtras;
  return {
    asesmenDetail: stored.asesmenDetail ?? seed.asesmenDetail,
    kronologi: stored.kronologi ?? seed.kronologi ?? [],
    keputusanSanksi: stored.keputusanSanksi ?? seed.keputusanSanksi,
    lingkungan: stored.lingkungan ?? seed.lingkungan,
    intake: stored.intake ?? seed.intake,
    pengecualianOrangTua: stored.pengecualianOrangTua ?? seed.pengecualianOrangTua,
    pendampingDikonfirmasi: stored.pendampingDikonfirmasi ?? seed.pendampingDikonfirmasi,
    laporanSemesteranAt: stored.laporanSemesteranAt ?? seed.laporanSemesteranAt,
  };
}

export type CasePatch = Partial<CaseRecord> & CaseExtras;

/** Status kasus dihitung dari langkah yang sudah selesai, supaya register selalu sejalan dengan alur. */
export function deriveStatus(record: CaseRecord): CaseStatus {
  const stages = record.stages;
  if (stages.keputusan?.completedAt) {
    return stages.pemulihan?.completedAt && stages.pelaporan?.completedAt ? "selesai" : "pemulihan";
  }
  if (stages.pemeriksaan?.completedAt) return "keputusan";
  if (record.ditugaskan.length > 0 || stages.pelindungan?.startedAt || stages.pelindungan?.completedAt) return "ditangani";
  return "baru";
}

interface Actor {
  name: string;
  role: Role;
}

/**
 * Menyimpan perubahan kasus (bidang bersarang dikirim utuh) beserta statusnya. Dengan `reason`, perubahan
 * dicatat di Jejak Akses sebagai "Mengubah kasus".
 */
export function commitCase(record: CaseRecord, patch: CasePatch, log?: { actor: Actor; reason: string }) {
  const merged = { ...record, ...patch } as CaseRecord;
  const status = deriveStatus(merged);
  const next: CasePatch = { ...patch, status };
  if (status === "selesai" && !merged.closedAt) next.closedAt = DEMO_NOW_ISO;
  updateCase(record.id, next);
  if (log) {
    logAccess({ actorName: log.actor.name, actorRole: log.actor.role, caseId: record.id, action: "ubah", reason: log.reason });
  }
}

/** Kronologi dengan satu baris baru di akhir (Lampiran 4 diisi berurutan). */
export function withKronologi(record: CaseRecord, entry: Omit<KronologiEntry, "id" | "at"> & { at?: string }): { kronologi: KronologiEntry[] } {
  const current = extrasOf(record).kronologi;
  const id = `kr-${record.id}-${current.length + 1}-${Math.random().toString(36).slice(2, 7)}`;
  return { kronologi: [...current, { ...entry, id, at: entry.at ?? DEMO_NOW_ISO }] };
}

/** Satu langkah dengan perubahan, sisanya utuh. */
export function withStage(record: CaseRecord, id: StageId, progress: Partial<StageProgress>): CaseRecord["stages"] {
  return { ...record.stages, [id]: { ...record.stages[id], ...progress } };
}

export function stageTitle(id: StageId): string {
  return CASE_STAGES.find((stage) => stage.id === id)?.title ?? id;
}

export function kualifikasiOf(id: KualifikasiId | undefined) {
  return id ? KUALIFIKASI.find((item) => item.id === id) : undefined;
}

export function memberName(id: string): string {
  return satgasMemberById(id)?.nama ?? id;
}

/** Inisial untuk "foto" petugas di papan informasi, tanpa gelar dan sebutan. */
export function initialsOf(name: string): string {
  const honorific = /^(ustadz|ustadzah|nyai|kh\.?|hj\.?|h\.|dr\.?|dra\.?|drs\.?|ir\.?)$/i;
  const words = name
    .split(",")[0]!
    .split(/\s+/)
    .filter((word) => word && !honorific.test(word));
  return words
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

/** Baris Tabel 6.3 menurut kedudukan terlapor. Pimpinan dan anggota Satgas mengikuti baris pendidik. */
export function sanksiRowFor(kedudukan: TerlaporKedudukan) {
  const id =
    kedudukan === "pendukung" || kedudukan === "pihak_ketiga"
      ? "pendukung"
      : kedudukan === "pengurus_santri"
        ? "pengurus-santri"
        : kedudukan === "santri"
          ? "santri"
          : kedudukan === "keluarga" || kedudukan === "tidak_diketahui"
            ? null
            : "pendidik";
  return id ? SANKSI.find((row) => row.id === id) : undefined;
}

export function terlaporAnak(record: CaseRecord): boolean {
  return record.terlapor.kedudukan === "santri" || record.terlapor.kedudukan === "pengurus_santri";
}

/** Dugaan tindak pidana: kualifikasi pidana, atau kekerasan seksual (Tabel 6.1: seluruh bentuknya pidana). */
export function wajibLaporPolisi(record: CaseRecord): boolean {
  return record.kualifikasi === "pidana" || record.bentuk.includes("seksual");
}

export interface CasePermissions {
  satgas: boolean;
  tugaskan: boolean;
  pelindungan: boolean;
  laporPimpinan: boolean;
  asesmen: boolean;
  rujukan: boolean;
  kronologi: boolean;
  selesaikanPemeriksaan: boolean;
  perpanjang: boolean;
  rekomendasi: boolean;
  putuskan: boolean;
  tindakanSementara: boolean;
  pemulihan: boolean;
  lingkungan: boolean;
  pelaporan: boolean;
  pesan: boolean;
  kodeLacak: boolean;
}

/**
 * Wewenang menurut pelaksana di Tabel 5.2 dan PRD bagian 4: Satgas mencatat, menilai, dan memeriksa;
 * pimpinan menonaktifkan dan memutuskan. Bila terlapor pimpinan, keputusan diambil yayasan bersama
 * Kankemenag dan dicatat Ketua Satgas.
 */
export function permissionsOf(role: Role, record: CaseRecord): CasePermissions {
  const ketua = role === "ketua_satgas";
  const anggota = role === "anggota_satgas";
  const pimpinan = role === "pimpinan";
  const satgas = ketua || anggota;
  const pengganti = ketua && record.disembunyikanDariPimpinan;
  return {
    satgas,
    tugaskan: ketua,
    pelindungan: satgas || pimpinan,
    laporPimpinan: ketua,
    asesmen: satgas,
    rujukan: satgas || pimpinan,
    kronologi: satgas,
    selesaikanPemeriksaan: ketua,
    perpanjang: ketua || pimpinan,
    rekomendasi: satgas,
    putuskan: pimpinan || pengganti,
    tindakanSementara: pimpinan || pengganti,
    pemulihan: satgas || pimpinan,
    lingkungan: ketua || pimpinan,
    pelaporan: ketua || pimpinan,
    pesan: satgas,
    kodeLacak: satgas,
  };
}

export type CaseTabId =
  | "ringkasan"
  | "pelindungan"
  | "asesmen"
  | "rujukan"
  | "pemeriksaan"
  | "pemulihan"
  | "pelaporan"
  | "pesan"
  | "jejak";

/** Isi bersama tiap tab detail kasus. */
export interface CaseTabProps {
  record: CaseRecord;
  extras: ReturnType<typeof extrasOf>;
  stages: StageDeadline[];
  perms: CasePermissions;
  user: CurrentUser;
  onOpenTab: (tab: CaseTabId) => void;
}

export function caseTabKey(caseId: string): string {
  return `safelapor/kasus/${caseId}/tab`;
}

/** Membuka detail kasus pada tab tertentu, mis. dari pengingat di register. */
export function rememberCaseTab(caseId: string, tab: CaseTabId) {
  writeSessionState(caseTabKey(caseId), tab);
}

/** "1 jam 45 menit", untuk selisih yang perlu menit, mis. waktu penerusan personel. */
export function formatJamMenit(ms: number): string {
  const total = Math.max(0, Math.round(ms / (60 * 1000)));
  const days = Math.floor(total / (24 * 60));
  const hours = Math.floor((total % (24 * 60)) / 60);
  const minutes = total % 60;
  const parts: string[] = [];
  if (days) parts.push(`${days} hari`);
  if (hours) parts.push(`${hours} jam`);
  if (minutes && !days) parts.push(`${minutes} menit`);
  return parts.length ? parts.join(" ") : "kurang dari 1 menit";
}

/**
 * Tindak lanjut 1 × 24 jam (`respondedWithin24h`): ya, tidak, atau masih dalam batas. Laporan yang belum
 * ditindaklanjuti padahal 24 jam sudah lewat dihitung tidak, bukan diabaikan.
 */
export function responseState(record: CaseRecord): "ya" | "tidak" | "menunggu" {
  const responded = respondedWithin24h(record);
  if (responded !== null) return responded ? "ya" : "tidak";
  return Date.parse(DEMO_NOW_ISO) - Date.parse(record.receivedAt) > 24 * MS.HOUR ? "tidak" : "menunggu";
}

// Tanggal dan jam WIB untuk formulir: isian tanggal memakai YYYY-MM-DD, jam ditulis "09.00".

const WIB_OFFSET = 7 * MS.HOUR;

export function wibDate(iso: string = DEMO_NOW_ISO): string {
  return new Date(Date.parse(iso) + WIB_OFFSET).toISOString().slice(0, 10);
}

export function wibTime(iso: string = DEMO_NOW_ISO): string {
  return new Date(Date.parse(iso) + WIB_OFFSET).toISOString().slice(11, 16).replace(":", ".");
}

/** ISO dari tanggal dan jam WIB, atau null bila jamnya tidak terbaca. */
export function toWibIso(date: string, time: string): string | null {
  const match = /^(\d{1,2})[.:](\d{2})$/.exec(time.trim());
  if (!date || !match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  const iso = new Date(`${date}T${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:00+07:00`);
  return Number.isNaN(iso.getTime()) ? null : iso.toISOString();
}

/** Selisih hari kalender (WIB) antara dua tanggal YYYY-MM-DD. */
export function daysBetween(fromDate: string, toDate: string): number {
  return Math.round((Date.parse(`${toDate}T00:00:00Z`) - Date.parse(`${fromDate}T00:00:00Z`)) / MS.DAY);
}

/** Tanggal YYYY-MM-DD ditambah sejumlah bulan, untuk jadwal verifikasi berkala. */
export function addMonths(date: string, months: number): string {
  const [year, month, day] = date.split("-").map(Number) as [number, number, number];
  const next = new Date(Date.UTC(year, month - 1 + months, day));
  return next.toISOString().slice(0, 10);
}
