/**
 * Penyimpanan mode prototipe: akun yang sedang dipakai, laporan yang dikirim lewat formulir, perubahan kasus, daftar
 * lembaga dan akun, serta jejak akses. Disimpan di localStorage supaya alur lintas halaman bisa didemokan, mis. santri
 * mengirim laporan di `/lapor` lalu koordinator menugaskannya. Ganti dengan API begitu backend tersedia; komponen cukup
 * memakai hook di bawah.
 */
import { useMemo, useSyncExternalStore } from "react";
import { DEMO_NOW_ISO, demoAt } from "@/lib/himayah/clock";
import { DEMO_KASUS } from "@/lib/himayah/demo/kasus";
import { AKUN, AKUN_DEMO, LEMBAGA, type Akun, type AkunDemoId } from "@/lib/himayah/demo/lembaga";
import { sekeluarga } from "@/lib/himayah/demo/pesantren";
import {
  aksesKasus,
  kodeLacakBaru,
  nomorBaru,
  rapikanKodeLacak,
  statusKasus,
  type Akses,
  type Kasus,
  type Pesan,
  type UntukSiapa,
} from "@/lib/himayah/kasus";
import type { Lembaga } from "@/lib/himayah/lembaga";
import type { Viewer } from "@/lib/himayah/roles";

export type JejakAksi = "buka" | "nama" | "ubah" | "buka-nama-tim" | "keluar" | "pesan";

export const JEJAK_AKSI_LABEL: Record<JejakAksi, string> = {
  buka: "Membuka kasus",
  nama: "Menampilkan nama",
  ubah: "Mengubah kasus",
  "buka-nama-tim": "Membuka nama korban untuk satgas lain",
  keluar: "Keluar dari kasus",
  pesan: "Membalas pelapor",
};

export interface JejakAkses {
  id: string;
  at: string;
  akunId: string;
  kasusId: string;
  aksi: JejakAksi;
  catatan?: string;
}

interface DemoState {
  akunId: AkunDemoId;
  kasusBaru: Kasus[];
  /**
   * Kasus yang sudah berubah, disimpan utuh dan menggantikan contohnya. Potongan perubahan tidak cukup: isian yang
   * dikosongkan (mis. penanggung jawab yang keluar) hilang dari JSON dan akan terisi lagi dari contohnya.
   */
  kasusUbah: Record<string, Kasus>;
  /** `${kasusId}:${akunId}` yang sudah menyatakan tidak punya hubungan dengan terlapor atau pesantrennya */
  bebas: string[];
  jejak: JejakAkses[];
  lembagaBaru: Lembaga[];
  lembagaUbah: Record<string, Partial<Lembaga>>;
  akunBaru: Akun[];
  akunUbah: Record<string, Partial<Akun>>;
}

const JEJAK_AWAL: JejakAkses[] = [
  { id: "j-8", at: demoAt(-1, "16:10"), akunId: "u-siti", kasusId: "K-5XBG", aksi: "buka" },
  { id: "j-7", at: demoAt(-1, "16:00"), akunId: "u-aisyah", kasusId: "K-3RZK", aksi: "keluar", catatan: "Alumni pesantren ini." },
  { id: "j-6", at: demoAt(-1, "15:00"), akunId: "u-arif", kasusId: "K-3RZK", aksi: "ubah", catatan: "Menunjuk penanggung jawab dan pendamping korban" },
  { id: "j-5", at: demoAt(-1, "09:30"), akunId: "u-lilik", kasusId: "K-8VPC", aksi: "ubah", catatan: "Mengundang Satgas RMI PBNU" },
  { id: "j-4", at: demoAt(-3, "20:08"), akunId: "u-siti", kasusId: "K-4H7M", aksi: "pesan" },
  { id: "j-3", at: demoAt(-5, "11:25"), akunId: "u-siti", kasusId: "K-4H7M", aksi: "ubah", catatan: "Mengundang Satgas RMI PBNU" },
  { id: "j-2", at: demoAt(-6, "20:40"), akunId: "u-ratna", kasusId: "K-4H7M", aksi: "nama" },
  { id: "j-1", at: demoAt(-6, "20:12"), akunId: "u-siti", kasusId: "K-4H7M", aksi: "buka" },
];

const INITIAL: DemoState = {
  akunId: "u-arif",
  kasusBaru: [],
  kasusUbah: {},
  bebas: ["K-4H7M:u-siti", "K-4H7M:u-ratna", "K-4H7M:u-luqman", "K-5XBG:u-siti"],
  jejak: JEJAK_AWAL,
  lembagaBaru: [],
  lembagaUbah: {},
  akunBaru: [],
  akunUbah: {},
};

const PREFIX = "himayah-demo:";
const STORAGE_KEY = `${PREFIX}satgas-v1`;

let state: DemoState = INITIAL;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) state = { ...INITIAL, ...(JSON.parse(raw) as Partial<DemoState>) };
    if (!AKUN_DEMO.includes(state.akunId)) state = { ...state, akunId: INITIAL.akunId };
    // Simpanan prototipe sebelumnya memakai bentuk lain dan tidak dibaca lagi.
    for (const key of Object.keys(window.localStorage)) {
      if (key.startsWith(PREFIX) && key !== STORAGE_KEY) window.localStorage.removeItem(key);
    }
  } catch {
    state = INITIAL;
  }
}

function setState(update: (current: DemoState) => DemoState) {
  load();
  state = update(state);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Penyimpanan diblokir: keadaan tetap berlaku selama halaman terbuka.
  }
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

function useDemoState(): DemoState {
  return useSyncExternalStore(subscribe, getSnapshot, () => INITIAL);
}

/* ------------------------------------------------------------------ */
/* Akun yang dipakai                                                    */
/* ------------------------------------------------------------------ */

export function useDemoAkunId(): AkunDemoId {
  return useDemoState().akunId;
}

export function setDemoAkun(akunId: AkunDemoId) {
  setState((current) => ({ ...current, akunId }));
}

/** Mengembalikan data contoh ke keadaan awal, dengan akun yang sedang dipakai. */
export function resetDemo() {
  setState((current) => ({ ...INITIAL, akunId: current.akunId }));
}

/* ------------------------------------------------------------------ */
/* Lembaga dan akun                                                     */
/* ------------------------------------------------------------------ */

export interface Direktori {
  lembaga: Lembaga[];
  akun: Akun[];
  lembagaById: (id: string | undefined) => Lembaga | undefined;
  akunById: (id: string | undefined) => Akun | undefined;
  /** Nama orang dari id akun; teks lain ditulis apa adanya */
  nama: (id: string | undefined) => string;
}

function susunDirektori(current: Pick<DemoState, "lembagaBaru" | "lembagaUbah" | "akunBaru" | "akunUbah">): Direktori {
  const lembaga = [...LEMBAGA, ...current.lembagaBaru].map((item) => ({ ...item, ...current.lembagaUbah[item.id] }));
  const akun = [...AKUN, ...current.akunBaru].map((item) => ({ ...item, ...current.akunUbah[item.id] }));
  const lembagaById = (id: string | undefined) => lembaga.find((item) => item.id === id);
  const akunById = (id: string | undefined) => akun.find((item) => item.id === id);
  return { lembaga, akun, lembagaById, akunById, nama: (id) => akunById(id)?.nama ?? id ?? "Belum ditunjuk" };
}

export function useDirektori(): Direktori {
  const { lembagaBaru, lembagaUbah, akunBaru, akunUbah } = useDemoState();
  return useMemo(() => susunDirektori({ lembagaBaru, lembagaUbah, akunBaru, akunUbah }), [lembagaBaru, lembagaUbah, akunBaru, akunUbah]);
}

export function tambahLembaga(lembaga: Omit<Lembaga, "id">) {
  setState((current) => ({ ...current, lembagaBaru: [...current.lembagaBaru, { ...lembaga, id: `l-${Date.now()}` }] }));
}

export function ubahLembaga(id: string, patch: Partial<Lembaga>) {
  setState((current) => ({ ...current, lembagaUbah: { ...current.lembagaUbah, [id]: { ...current.lembagaUbah[id], ...patch } } }));
}

export function tambahAkun(akun: Omit<Akun, "id">) {
  setState((current) => ({ ...current, akunBaru: [...current.akunBaru, { ...akun, id: `u-${Date.now()}` }] }));
}

export function ubahAkun(id: string, patch: Partial<Akun>) {
  setState((current) => ({ ...current, akunUbah: { ...current.akunUbah, [id]: { ...current.akunUbah[id], ...patch } } }));
}

/* ------------------------------------------------------------------ */
/* Kasus                                                                */
/* ------------------------------------------------------------------ */

function gabungKasus(current: Pick<DemoState, "kasusBaru" | "kasusUbah">): Kasus[] {
  return [...current.kasusBaru, ...DEMO_KASUS]
    .map((item) => current.kasusUbah[item.id] ?? item)
    .sort((a, b) => Date.parse(b.diterimaAt) - Date.parse(a.diterimaAt));
}

export function useSemuaKasus(): Kasus[] {
  const { kasusBaru, kasusUbah } = useDemoState();
  return useMemo(() => gabungKasus({ kasusBaru, kasusUbah }), [kasusBaru, kasusUbah]);
}

export interface KasusTerlihat {
  kasus: Kasus;
  akses: Akses;
}

/** Kasus yang boleh terbaca orang ini, beserta batas lihatnya (`aksesKasus`). */
export function useKasusTerlihat(viewer: Viewer): KasusTerlihat[] {
  const semua = useSemuaKasus();
  const { id, role, lembagaId, kind } = viewer;
  return useMemo(
    () =>
      semua.flatMap((kasus) => {
        const akses = aksesKasus(kasus, { id, role, lembagaId, kind });
        return akses ? [{ kasus, akses }] : [];
      }),
    [semua, id, role, lembagaId, kind]
  );
}

export interface Perubahan {
  akunId: string;
  /** Baris baru di kronologi */
  teks?: string;
  untuk?: UntukSiapa;
  /** Dicatat di Jejak Akses; bawaan "ubah" */
  aksi?: JejakAksi;
  catatan?: string;
  at?: string;
}

function baris(jejak: JejakAkses[], entry: Omit<JejakAkses, "id" | "at"> & { at?: string }): JejakAkses[] {
  return [{ ...entry, id: `j-${jejak.length + 1}-${Date.now()}`, at: entry.at ?? DEMO_NOW_ISO }, ...jejak];
}

/**
 * Mengubah kasus. Kronologi hanya bertambah: baris lama tidak bisa diubah atau dihapus (PRD bagian 7, aturan 7), dan
 * setiap perubahan ikut tercatat di Jejak Akses.
 */
export function ubahKasus(id: string, patch: (kasus: Kasus) => Partial<Kasus>, perubahan: Perubahan) {
  setState((current) => {
    const kasus = gabungKasus(current).find((item) => item.id === id);
    if (!kasus) return current;
    const isi = patch(kasus);
    const at = perubahan.at ?? DEMO_NOW_ISO;
    const kronologi = perubahan.teks
      ? [...kasus.kronologi, { id: `c-${kasus.kronologi.length + 1}-${Date.now()}`, at, oleh: perubahan.akunId, teks: perubahan.teks, untuk: perubahan.untuk ?? "inti" }]
      : kasus.kronologi;
    return {
      ...current,
      kasusUbah: { ...current.kasusUbah, [id]: { ...kasus, ...isi, kronologi } },
      jejak: baris(current.jejak, {
        akunId: perubahan.akunId,
        kasusId: id,
        aksi: perubahan.aksi ?? "ubah",
        // Catatan inti hanya untuk penanggung jawab dan pendamping, jadi isinya tidak ikut ke Jejak Akses.
        catatan: perubahan.catatan ?? (perubahan.untuk === "tim" ? perubahan.teks : undefined),
      }),
    };
  });
}

export type LaporanBaru = Pick<
  Kasus,
  "pesantrenId" | "pesantrenLain" | "sumber" | "nomorAsal" | "dicatat" | "pelapor" | "korban" | "terlapor" | "bentuk" | "tanda" | "tempat" | "waktu" | "ringkasan" | "uraian"
> & { diterimaAt?: string };

/**
 * Laporan baru, dari formulir pelapor maupun dicatat petugas. Selalu masuk Laporan Masuk: tidak ada tombol tolak
 * (juknis Bab V A4), dan pesantren tidak menerima salinannya.
 */
export function kirimLaporan(laporan: LaporanBaru): Kasus {
  load();
  const semua = gabungKasus(state);
  const kasus: Kasus = {
    ...laporan,
    id: nomorBaru(new Set(semua.map((item) => item.id))),
    kodeLacak: kodeLacakBaru(new Set(semua.map((item) => rapikanKodeLacak(item.kodeLacak)))),
    diterimaAt: laporan.diterimaAt ?? DEMO_NOW_ISO,
    tim: [],
    keluar: [],
    pelindungan: {},
    rujukan: [],
    kronologi: [],
    pesan: [],
  };
  setState((current) => ({
    ...current,
    kasusBaru: [kasus, ...current.kasusBaru],
    jejak: laporan.dicatat ? baris(current.jejak, { akunId: laporan.dicatat.akunId, kasusId: kasus.id, aksi: "ubah", catatan: "Mencatat laporan" }) : current.jejak,
  }));
  return kasus;
}

/** Laporan yang cocok dengan kode lacak pelapor. */
export function useKasusDariKode(kode: string): Kasus | undefined {
  const semua = useSemuaKasus();
  const rapi = rapikanKodeLacak(kode);
  return useMemo(() => (rapi ? semua.find((item) => rapikanKodeLacak(item.kodeLacak) === rapi) : undefined), [semua, rapi]);
}

/** Pesan dua arah lewat kode lacak. Pesan pelapor tidak masuk Jejak Akses, karena pelapor tidak punya akun. */
export function kirimPesan(id: string, dari: Pesan["dari"], teks: string, akunId?: string) {
  setState((current) => {
    const kasus = gabungKasus(current).find((item) => item.id === id);
    if (!kasus) return current;
    return {
      ...current,
      kasusUbah: { ...current.kasusUbah, [id]: { ...kasus, pesan: [...kasus.pesan, { dari, at: DEMO_NOW_ISO, teks }] } },
      jejak: akunId ? baris(current.jejak, { akunId, kasusId: id, aksi: "pesan" }) : current.jejak,
    };
  });
}

/** Kasus lain yang masih terbuka dari pesantren yang sama, termasuk satpen di bawahnya, untuk mencocokkan laporan ganda. */
export function kasusSepesantren(semua: Kasus[], kasus: Pick<Kasus, "id" | "pesantrenId">): Kasus[] {
  const { pesantrenId } = kasus;
  if (!pesantrenId) return [];
  return semua.filter((item) => {
    if (item.id === kasus.id || !item.pesantrenId || !sekeluarga(item.pesantrenId, pesantrenId)) return false;
    const status = statusKasus(item);
    return status === "baru" || status === "berjalan";
  });
}

/* ------------------------------------------------------------------ */
/* Hubungan kepentingan dan jejak akses                                 */
/* ------------------------------------------------------------------ */

export function useBebasHubungan(kasusId: string, akunId: string): boolean {
  return useDemoState().bebas.includes(`${kasusId}:${akunId}`);
}

export function useBelumMenyatakan(akunId: string): (kasusId: string) => boolean {
  const { bebas } = useDemoState();
  return useMemo(() => (kasusId: string) => !bebas.includes(`${kasusId}:${akunId}`), [bebas, akunId]);
}

export function nyatakanBebas(kasusId: string, akunId: string) {
  setState((current) => ({ ...current, bebas: [...current.bebas, `${kasusId}:${akunId}`] }));
}

/**
 * Petugas menyatakan punya hubungan dengan terlapor atau pesantrennya: keluar dari kasus, dan perannya kosong lagi
 * supaya digantikan.
 */
export function keluarDariKasus(kasusId: string, akunId: string, alasan: string) {
  ubahKasus(
    kasusId,
    (kasus) => ({
      penanggungJawab: kasus.penanggungJawab === akunId ? undefined : kasus.penanggungJawab,
      pendamping: kasus.pendamping === akunId ? undefined : kasus.pendamping,
      ditugaskanAt: kasus.penanggungJawab === akunId ? undefined : kasus.ditugaskanAt,
      tim: kasus.tim.map((item) => (item.akunId === akunId ? { ...item, akunId: undefined, bukaNama: undefined } : item)),
      keluar: [...kasus.keluar, { akunId, alasan, at: DEMO_NOW_ISO }],
    }),
    { akunId, aksi: "keluar", catatan: alasan }
  );
}

export function useJejak(): JejakAkses[] {
  return useDemoState().jejak;
}

export function catatJejak(entry: Omit<JejakAkses, "id" | "at">) {
  setState((current) => ({ ...current, jejak: baris(current.jejak, entry) }));
}
