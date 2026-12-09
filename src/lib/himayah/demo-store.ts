/**
 * Penyimpanan mode prototipe: peran yang sedang dipakai, laporan yang dikirim lewat formulir, perubahan
 * kasus, dan jejak akses. Disimpan di localStorage supaya alur lintas halaman bisa didemokan, mis.
 * santri mengirim laporan di `/lapor` lalu Ketua Satgas melihatnya di register. Ganti dengan API begitu
 * backend tersedia; komponen cukup memakai hook di bawah.
 */
import { useMemo, useSyncExternalStore } from "react";
import type { CaseRecord, ChannelId, PelaporKedudukan, TerlaporKedudukan } from "@/lib/himayah/cases";
import { DEMO_NOW_ISO, demoAt } from "@/lib/himayah/clock";
import { DEMO_CASES } from "@/lib/himayah/demo/cases";
import { DEMO_USERS, SATGAS, type DemoUser } from "@/lib/himayah/demo/people";
import type { BentukKekerasanId } from "@/lib/himayah/juknis";
import type { Role } from "@/lib/himayah/roles";

export type AccessAction = "buka-kasus" | "buka-identitas" | "cetak" | "ubah" | "kirim-laporan";

export const ACCESS_ACTION_LABEL: Record<AccessAction, string> = {
  "buka-kasus": "Membuka kasus",
  "buka-identitas": "Membuka identitas",
  cetak: "Mencetak dokumen",
  ubah: "Mengubah kasus",
  "kirim-laporan": "Mengirim laporan",
};

export interface AccessLogEntry {
  id: string;
  at: string;
  actorName: string;
  actorRole: Role;
  caseId: string;
  action: AccessAction;
  /** Alasan wajib untuk membuka identitas */
  reason?: string;
}

interface DemoState {
  version: 1;
  role: Role;
  addedCases: CaseRecord[];
  caseUpdates: Record<string, Partial<CaseRecord>>;
  accessLog: AccessLogEntry[];
  /** `${caseId}:${memberId}` yang sudah menyatakan bebas konflik kepentingan (LP-12) */
  coiDeclared: string[];
}

const SEED_ACCESS_LOG: AccessLogEntry[] = [
  { id: "a-09", at: demoAt(-1, "10:05"), actorName: "Ustadzah Nur Aini", actorRole: "ketua_satgas", caseId: "K-2026-010", action: "buka-identitas", reason: "Menyiapkan surat rujukan psikolog UPTD PPA" },
  { id: "a-08", at: demoAt(-1, "10:00"), actorName: "Ustadzah Nur Aini", actorRole: "ketua_satgas", caseId: "K-2026-010", action: "buka-kasus" },
  { id: "a-07", at: demoAt(-1, "08:45"), actorName: "Dra. Siti Rohmah", actorRole: "kankemenag", caseId: "K-2026-012", action: "buka-kasus" },
  { id: "a-06", at: demoAt(-2, "16:31"), actorName: "Ahmad Ridwan", actorRole: "anggota_satgas", caseId: "K-2026-012", action: "buka-kasus" },
  { id: "a-05", at: demoAt(-3, "14:15"), actorName: "KH. Ahmad Fauzan", actorRole: "pimpinan", caseId: "K-2026-010", action: "buka-identitas", reason: "Keputusan penonaktifan terlapor" },
  { id: "a-04", at: demoAt(-3, "14:12"), actorName: "KH. Ahmad Fauzan", actorRole: "pimpinan", caseId: "K-2026-010", action: "buka-kasus" },
  { id: "a-03", at: demoAt(-6, "11:20"), actorName: "Dewi Lestari", actorRole: "anggota_satgas", caseId: "K-2026-011", action: "cetak", reason: "Berita acara pemeriksaan" },
  { id: "a-02", at: demoAt(-6, "11:05"), actorName: "Ustadz Hasan Basri", actorRole: "anggota_satgas", caseId: "K-2026-011", action: "buka-kasus" },
  { id: "a-01", at: demoAt(-12, "10:00"), actorName: "Ustadzah Nur Aini", actorRole: "ketua_satgas", caseId: "K-2026-010", action: "kirim-laporan", reason: "Laporan kejadian kasus berat ke Kankemenag dan Kanwil" },
];

const INITIAL: DemoState = {
  version: 1,
  role: "ketua_satgas",
  addedCases: [],
  caseUpdates: {},
  accessLog: SEED_ACCESS_LOG,
  coiDeclared: [],
};

const STORAGE_KEY = "himayah-demo:v1";

let state: DemoState = INITIAL;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) state = { ...INITIAL, ...(JSON.parse(raw) as Partial<DemoState>) };
  } catch {
    state = INITIAL;
  }
}

function persist() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Penyimpanan diblokir: keadaan tetap berlaku selama halaman terbuka.
  }
}

function setState(update: (current: DemoState) => DemoState) {
  load();
  state = update(state);
  persist();
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    loaded = false;
    load();
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): DemoState {
  load();
  return state;
}

function getServerSnapshot(): DemoState {
  return INITIAL;
}

function useDemoState(): DemoState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function useDemoRole(): Role {
  return useDemoState().role;
}

export function setDemoRole(role: Role) {
  setState((current) => ({ ...current, role }));
}

const RESET_EVENT = "himayah-demo-reset";

/**
 * Penyimpanan modul lain (mis. SAFEGUARD, SAFEINDEKS) mendaftarkan fungsi atur ulangnya di sini, supaya
 * "Atur ulang data contoh" mengembalikan semua modul sekaligus tanpa `lib` mengimpor fitur.
 */
export function onDemoReset(handler: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(RESET_EVENT, handler);
  return () => window.removeEventListener(RESET_EVENT, handler);
}

/** Mengembalikan data contoh semua modul ke keadaan awal, dengan peran yang sedang dipakai. */
export function resetDemo() {
  setState((current) => ({ ...INITIAL, role: current.role }));
  try {
    // Kunci modul yang belum dimuat di tab ini tetap terhapus.
    for (const key of Object.keys(window.localStorage)) {
      if (key.startsWith("himayah-demo:") && key !== STORAGE_KEY) window.localStorage.removeItem(key);
    }
  } catch {
    // Penyimpanan diblokir: cukup atur ulang yang di memori.
  }
  window.dispatchEvent(new Event(RESET_EVENT));
}

function applyUpdates(record: CaseRecord, updates: Record<string, Partial<CaseRecord>>): CaseRecord {
  const patch = updates[record.id];
  return patch ? { ...record, ...patch } : record;
}

/** Semua kasus pesantren contoh, terbaru di atas, termasuk yang dikirim selama demo. */
export function useAllCases(): CaseRecord[] {
  const { addedCases, caseUpdates } = useDemoState();
  return useMemo(
    () =>
      [...addedCases, ...DEMO_CASES]
        .map((record) => applyUpdates(record, caseUpdates))
        .sort((a, b) => Date.parse(b.receivedAt) - Date.parse(a.receivedAt)),
    [addedCases, caseUpdates]
  );
}

/**
 * Kasus yang boleh dilihat pengguna (need-to-know, PRD bagian 4 dan 8): Ketua Satgas seluruh register,
 * pimpinan seluruh register kecuali kasus yang melibatkan dirinya, anggota hanya kasus yang ditugaskan
 * kepadanya dan tidak dikeluarkan karena konflik kepentingan. Peran lain tidak melihat isi kasus.
 *
 * Laporan yang pelapornya memilih "kirim langsung ke Kankemenag" (LP-8) tidak masuk register pesantren
 * sama sekali: pelapor memilihnya karena tidak percaya pada Satgas pesantrennya. Petugas Kankemenag yang
 * memutuskan kapan Satgas dilibatkan.
 */
export function casesVisibleTo(cases: CaseRecord[], user: Pick<DemoUser, "role" | "satgasMemberId">): CaseRecord[] {
  const pesantrenCases = cases.filter((record) => record.channel !== "kankemenag");
  switch (user.role) {
    case "ketua_satgas":
      return pesantrenCases.filter((record) => record.terlapor.kedudukan !== "ketua_satgas");
    case "pimpinan":
      return pesantrenCases.filter((record) => !record.disembunyikanDariPimpinan);
    case "anggota_satgas":
      return pesantrenCases.filter(
        (record) =>
          !!user.satgasMemberId &&
          record.ditugaskan.includes(user.satgasMemberId) &&
          !record.dikeluarkan.some((item) => item.memberId === user.satgasMemberId)
      );
    default:
      return [];
  }
}

export function useVisibleCases(): CaseRecord[] {
  const role = useDemoRole();
  const cases = useAllCases();
  return useMemo(() => casesVisibleTo(cases, DEMO_USERS[role]), [cases, role]);
}

export function useCaseById(id: string): CaseRecord | undefined {
  const cases = useAllCases();
  return useMemo(() => cases.find((record) => record.id === id), [cases, id]);
}

/** Kode lacak tanpa spasi, tanda hubung, dan huruf kecil, supaya "melati 2741" cocok dengan "MELATI-2741". */
export function normalizeKodeLacak(kode: string): string {
  return kode.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function useCaseByKodeLacak(kode: string): CaseRecord | undefined {
  const cases = useAllCases();
  const normalized = normalizeKodeLacak(kode);
  return useMemo(
    () => (normalized ? cases.find((record) => normalizeKodeLacak(record.kodeLacak) === normalized) : undefined),
    [cases, normalized]
  );
}

/**
 * Mengubah kasus. Bidang bersarang (mis. `stages`, `pelindungan`) dikirim utuh oleh pemanggil, karena
 * perubahan digabung satu tingkat saja.
 */
export function updateCase(id: string, patch: Partial<CaseRecord>) {
  setState((current) => ({
    ...current,
    caseUpdates: { ...current.caseUpdates, [id]: { ...current.caseUpdates[id], ...patch } },
  }));
}

export function useAccessLog(): AccessLogEntry[] {
  return useDemoState().accessLog;
}

export function logAccess(entry: Omit<AccessLogEntry, "id" | "at"> & { at?: string }) {
  setState((current) => ({
    ...current,
    accessLog: [
      { ...entry, id: `a-${current.accessLog.length + 1}-${Date.now()}`, at: entry.at ?? DEMO_NOW_ISO },
      ...current.accessLog,
    ],
  }));
}

export function useCoiDeclared(caseId: string, memberId: string | undefined): boolean {
  const { coiDeclared } = useDemoState();
  return !!memberId && coiDeclared.includes(`${caseId}:${memberId}`);
}

export function declareNoConflict(caseId: string, memberId: string) {
  setState((current) => ({ ...current, coiDeclared: [...current.coiDeclared, `${caseId}:${memberId}`] }));
}

/** Anggota menyatakan konflik kepentingan: dikeluarkan dari kasus (LP-12). */
export function declareConflict(caseId: string, memberId: string, alasan: string) {
  setState((current) => {
    const record = [...current.addedCases, ...DEMO_CASES].map((item) => applyUpdates(item, current.caseUpdates)).find((item) => item.id === caseId);
    if (!record) return current;
    const patch: Partial<CaseRecord> = {
      ditugaskan: record.ditugaskan.filter((id) => id !== memberId),
      dikeluarkan: [...record.dikeluarkan, { memberId, alasan, at: DEMO_NOW_ISO }],
    };
    return { ...current, caseUpdates: { ...current.caseUpdates, [caseId]: { ...current.caseUpdates[caseId], ...patch } } };
  });
}

const KODE_WORDS = ["MELATI", "MAWAR", "ANGGREK", "KENANGA", "CEMPAKA", "KAMBOJA", "TERATAI", "DAHLIA", "SEROJA", "BUGENVIL", "ASOKA", "SAKURA"];

/**
 * Kode lacak berupa nama bunga dan empat angka, mudah diingat anak yang tidak memegang ponsel
 * (rekomendasi tinjauan PRD). Server wajib membatasi percobaan supaya kode tidak bisa ditebak.
 */
export function generateKodeLacak(taken: ReadonlySet<string> = new Set()): string {
  for (;;) {
    const word = KODE_WORDS[Math.floor(Math.random() * KODE_WORDS.length)] ?? "MELATI";
    const digits = String(Math.floor(1000 + Math.random() * 9000));
    const kode = `${word}-${digits}`;
    if (!taken.has(normalizeKodeLacak(kode))) return kode;
  }
}

export interface ReportInput {
  channel: ChannelId;
  receivedBy: string;
  anonim: boolean;
  pelapor: { kedudukan: PelaporKedudukan; nama?: string; kontak?: string };
  korban: CaseRecord["korban"];
  terlapor: { inisial: string; kedudukan: TerlaporKedudukan; personelId?: string };
  bentuk: BentukKekerasanId[];
  uraian: string;
  tempat?: string;
  waktuKejadian?: string;
  masihBerlangsung: CaseRecord["masihBerlangsung"];
  korbanLain: CaseRecord["korbanLain"];
  kebutuhanMendesak?: string[];
  /** Pelapor memilih mengirim langsung ke Kankemenag (LP-8) */
  langsungKankemenag?: boolean;
  /** Jenis kelamin petugas yang diinginkan pelapor untuk menghubunginya */
  petugasDiinginkan?: "L" | "P";
  /** Pesantren tujuan dari kode QR; bawaan pesantren contoh */
  pesantrenId?: string;
  personelForward?: CaseRecord["personelForward"];
  /** Saat laporan diterima; bawaan "saat ini" prototipe */
  receivedAt?: string;
}

/**
 * Mencatat laporan baru ke register (LP-2, LP-4, LP-7). Laporan daring langsung masuk register dan
 * tidak bisa ditolak penerima (juknis Bab V A4). Jalur khusus PRD bagian 8: terlapor pimpinan
 * disembunyikan dari pimpinan dan diteruskan ke Kankemenag; terlapor anggota Satgas dikeluarkan dari kasus.
 */
export function submitReport(input: ReportInput): CaseRecord {
  load();
  const all = [...state.addedCases, ...DEMO_CASES];
  const lastNumber = Math.max(...all.map((record) => Number(record.id.split("-")[2] ?? 0)));
  const id = `K-2026-${String(lastNumber + 1).padStart(3, "0")}`;
  const receivedAt = input.receivedAt ?? DEMO_NOW_ISO;
  const terlaporPimpinan = input.terlapor.kedudukan === "pimpinan";
  const excluded: CaseRecord["dikeluarkan"] = [];
  if (terlaporPimpinan) {
    for (const member of SATGAS.anggota) {
      if ("keluargaDari" in member && member.keluargaDari === "p-01") {
        excluded.push({ memberId: member.id, alasan: "Keluarga terlapor, dikeluarkan otomatis", at: receivedAt });
      }
    }
  }
  if (input.terlapor.personelId) {
    const member = SATGAS.anggota.find((item) => "personelId" in item && item.personelId === input.terlapor.personelId);
    if (member) excluded.push({ memberId: member.id, alasan: "Terlapor, dikeluarkan otomatis", at: receivedAt });
  }

  const record: CaseRecord = {
    id,
    kodeLacak: generateKodeLacak(new Set(all.map((item) => normalizeKodeLacak(item.kodeLacak)))),
    pesantrenId: input.pesantrenId ?? "pp-darul-hikmah",
    receivedAt,
    channel: input.langsungKankemenag ? "kankemenag" : input.channel,
    receivedBy: input.receivedBy,
    anonim: input.anonim,
    pelapor: input.pelapor,
    korban: input.korban,
    terlapor: input.terlapor,
    bentuk: input.bentuk,
    ringkasan: "Laporan baru, ringkasan tersamar diisi Satgas.",
    uraian: input.uraian,
    tempat: input.tempat,
    waktuKejadian: input.waktuKejadian,
    masihBerlangsung: input.masihBerlangsung,
    korbanLain: input.korbanLain,
    kebutuhanMendesak: input.kebutuhanMendesak,
    petugasDiinginkan: input.petugasDiinginkan,
    status: "baru",
    stages: { penerimaan: { completedAt: receivedAt } },
    pelindungan: {},
    ditugaskan: [],
    dikeluarkan: excluded,
    disembunyikanDariPimpinan: terlaporPimpinan,
    diteruskanKankemenag: terlaporPimpinan || !!input.langsungKankemenag,
    rujukan: [],
    pemulihan: [],
    personelForward: input.personelForward,
    pesan: [],
  };
  setState((current) => ({ ...current, addedCases: [record, ...current.addedCases] }));
  return record;
}

/** Pesan dua arah lewat kode lacak. */
export function addCaseMessage(record: CaseRecord, dari: "pelapor" | "satgas", teks: string) {
  updateCase(record.id, { pesan: [...record.pesan, { dari, at: DEMO_NOW_ISO, teks }] });
}
