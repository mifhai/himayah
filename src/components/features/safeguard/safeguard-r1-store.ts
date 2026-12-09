/**
 * Keadaan prototipe SAFEGUARD Rilis 1 (kebijakan, tata tertib, kode etik, Satgas, personel) selama halaman terbuka.
 * Disimpan di memori supaya perubahan di satu halaman terlihat di halaman lain, mis. tanda tangan kertas yang dicatat
 * di Kode Etik tampil di Personel, atau draf yang disunting operator bisa ditetapkan pimpinan sesudah berganti peran.
 * Memuat ulang halaman mengembalikan data contoh. Ganti dengan API begitu backend tersedia.
 */
import { useSyncExternalStore } from "react";
import { DEMO_NOW_ISO } from "@/lib/himayah/clock";
import { PERSONEL, SATGAS, type Personel, type SatgasMember } from "@/lib/himayah/demo/people";
import { KEBIJAKAN, TATA_TERTIB, type PasalTataTertib } from "@/lib/himayah/demo/safeguard";
import { TEMPLAT_UNSUR_KEBIJAKAN } from "@/lib/himayah/demo/safeguard-extra";
import { UNSUR_KEBIJAKAN } from "@/lib/himayah/juknis";
import { onDemoReset } from "@/lib/himayah/demo-store";

export interface KebijakanState {
  status: "draf" | "ditetapkan";
  versi: string;
  diperbarui: string;
  diperbaruiOleh: string;
  /** Isi per unsur (id `UNSUR_KEBIJAKAN`); teks kosong berarti belum diisi */
  isi: Record<string, string>;
  langkahSelesai: string[];
  timPenyusun: string[];
  skNomor?: string;
  ditetapkanAt?: string;
  ditetapkanOleh?: string;
  penetap?: "pimpinan" | "yayasan";
}

export type PasalStatus = PasalTataTertib["status"] | "aman";

export interface PasalState extends Omit<PasalTataTertib, "status"> {
  status: PasalStatus;
  alasanAman?: string;
  riwayat: { at: string; oleh: string; aksi: string }[];
}

export interface TataTertibState {
  dokumen: string;
  berkas: string;
  diunggah: string;
  jumlahPasal: number;
  pasal: PasalState[];
  riwayatBerkas: { dokumen: string; berkas: string; diunggah: string }[];
}

export interface PersonelRecord extends Personel {
  /** Pengingat tanda tangan terakhir (pesan hanya berisi tautan) */
  pengingatAt?: string;
  /** Tautan tanda tangan + OTP untuk pihak ketiga */
  tautanAt?: string;
  /** Nama berkas pindaian pakta kertas */
  pindaian?: string;
  sumber?: "baru" | "emis";
}

export interface SatgasState {
  anggota: SatgasMember[];
  skNomor: string;
  skTanggal: string;
  tembusanKankemenag: string;
  /** Id anggota menurut SK terakhir, untuk menandai anggota yang belum ber-SK */
  anggotaSk: string[];
  /** Susunan berubah sejak SK terakhir; perlu SK perubahan dan tembusan baru */
  berubahSejakSk: boolean;
  riwayat: { at: string; oleh: string; aksi: string }[];
}

export interface SafeguardR1State {
  kebijakan: KebijakanState;
  tataTertib: TataTertibState;
  personel: PersonelRecord[];
  satgas: SatgasState;
}

const INITIAL: SafeguardR1State = {
  kebijakan: {
    status: KEBIJAKAN.status,
    versi: KEBIJAKAN.versi,
    diperbarui: KEBIJAKAN.diperbarui,
    diperbaruiOleh: "Rina Marlina",
    isi: Object.fromEntries(
      UNSUR_KEBIJAKAN.map((unsur) => [
        unsur.id,
        KEBIJAKAN.unsurTerisi.includes(unsur.id) ? (TEMPLAT_UNSUR_KEBIJAKAN[unsur.id] ?? "") : "",
      ])
    ),
    langkahSelesai: KEBIJAKAN.langkahSelesai,
    timPenyusun: KEBIJAKAN.timPenyusun,
    skNomor: KEBIJAKAN.skNomor,
    ditetapkanAt: KEBIJAKAN.ditetapkanAt,
  },
  tataTertib: {
    dokumen: TATA_TERTIB.dokumen,
    berkas: "tata-tertib-santri-2025-2026.pdf",
    diunggah: TATA_TERTIB.diunggah,
    jumlahPasal: TATA_TERTIB.jumlahPasal,
    pasal: TATA_TERTIB.pasal.map((item) => ({
      ...item,
      riwayat: [
        { at: "2026-11-12T10:00:00+07:00", oleh: "HIMAYAH", aksi: "Ditandai otomatis dari kata kunci" },
        ...(item.status === "direvisi" || item.status === "disahkan"
          ? [{ at: "2026-11-26T13:30:00+07:00", oleh: "Rina Marlina", aksi: "Usulan revisi diterima tim" }]
          : []),
        ...(item.status === "disahkan"
          ? [{ at: "2026-12-02T09:15:00+07:00", oleh: "KH. Ahmad Fauzan", aksi: "Revisi disahkan pimpinan" }]
          : []),
      ],
    })),
    riwayatBerkas: [],
  },
  personel: PERSONEL,
  satgas: {
    anggota: SATGAS.anggota,
    skNomor: SATGAS.skNomor,
    skTanggal: SATGAS.skTanggal,
    tembusanKankemenag: SATGAS.tembusanKankemenag,
    anggotaSk: SATGAS.anggota.map((member) => member.id),
    berubahSejakSk: false,
    riwayat: [
      { at: "2026-11-21T10:00:00+07:00", oleh: "KH. Ahmad Fauzan", aksi: "Tembusan SK dikirim ke Kankemenag Kabupaten Bogor" },
      { at: "2026-11-20T09:00:00+07:00", oleh: "KH. Ahmad Fauzan", aksi: `SK ${SATGAS.skNomor} ditetapkan` },
    ],
  },
};

let state: SafeguardR1State = INITIAL;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getSnapshot = () => state;
const getServerSnapshot = () => INITIAL;

export function useSafeguardR1(): SafeguardR1State {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

function setState(update: (current: SafeguardR1State) => SafeguardR1State) {
  state = update(state);
  for (const listener of listeners) listener();
}

/** Mengembalikan data contoh SAFEGUARD Rilis 1, mis. dari menu "Atur ulang data contoh". */
export function resetSafeguardR1() {
  setState(() => INITIAL);
}

export function updateKebijakan(patch: Partial<KebijakanState>) {
  setState((current) => ({ ...current, kebijakan: { ...current.kebijakan, ...patch } }));
}

export function updateTataTertib(patch: Partial<TataTertibState>) {
  setState((current) => ({ ...current, tataTertib: { ...current.tataTertib, ...patch } }));
}

/** Mengubah satu pasal dan mencatat aksinya di riwayat pasal itu. */
export function updatePasal(id: string, patch: Partial<PasalState>, aksi: { oleh: string; aksi: string }) {
  setState((current) => ({
    ...current,
    tataTertib: {
      ...current.tataTertib,
      pasal: current.tataTertib.pasal.map((item) =>
        item.id === id ? { ...item, ...patch, riwayat: [...item.riwayat, { at: DEMO_NOW_ISO, ...aksi }] } : item
      ),
    },
  }));
}

export function updatePersonel(ids: string[], patch: (person: PersonelRecord) => Partial<PersonelRecord>) {
  setState((current) => ({
    ...current,
    personel: current.personel.map((person) => (ids.includes(person.id) ? { ...person, ...patch(person) } : person)),
  }));
}

export function addPersonel(records: PersonelRecord[]) {
  setState((current) => ({ ...current, personel: [...current.personel, ...records] }));
}

/** Id baru untuk personel yang ditambahkan selama demo. */
export function nextPersonelId(personel: PersonelRecord[], offset = 0): string {
  const last = Math.max(...personel.map((person) => Number(person.id.replace(/\D/g, "")) || 0));
  return `p-${String(last + 1 + offset).padStart(2, "0")}`;
}

export function updateSatgas(patch: Partial<SatgasState>, aksi?: { oleh: string; aksi: string }) {
  setState((current) => ({
    ...current,
    satgas: {
      ...current.satgas,
      ...patch,
      riwayat: aksi ? [{ at: DEMO_NOW_ISO, ...aksi }, ...current.satgas.riwayat] : current.satgas.riwayat,
    },
  }));
}

/** Daftar personel terkini (data contoh ditambah perubahan selama demo), untuk modul lain yang ingin memakainya. */
export function usePersonelList(): PersonelRecord[] {
  return useSafeguardR1().personel;
}

/** Ringkasan tanda tangan kode etik dari daftar terkini; rumusnya sama dengan `kodeEtikProgress()`. */
export function kodeEtikSummary(personel: PersonelRecord[]) {
  const total = personel.length;
  const signed = personel.filter((person) => person.kodeEtik.status === "ditandatangani").length;
  const thirdParty = personel.filter((person) => person.kategori === "pihak_ketiga");
  const thirdPartySigned = thirdParty.filter((person) => person.kodeEtik.status === "ditandatangani").length;
  return {
    total,
    signed,
    unsigned: total - signed,
    percent: total === 0 ? 0 : Math.round((signed / total) * 100),
    thirdParty: thirdParty.length,
    thirdPartySigned,
    paper: personel.filter((person) => person.kodeEtik.cara === "kertas").length,
  };
}

// "Atur ulang data contoh" di menu Prototipe ikut mengembalikan keadaan modul ini.
onDemoReset(resetSafeguardR1);
