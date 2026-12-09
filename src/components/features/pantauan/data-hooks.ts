/**
 * Daftar yang dipakai beberapa halaman Pantauan: laporan langsung (register terpisah Kankemenag,
 * keputusan 2) dan kotak masuk laporan kasus berat (LP-13).
 */
import { useMemo } from "react";
import type { CaseRecord } from "@/lib/himayah/cases";
import { useAllCases } from "@/lib/himayah/demo-store";
import { PESANTREN_CALENDAR } from "@/lib/himayah/demo/pesantren";
import {
  KASUS_BERAT_WILAYAH,
  LAPORAN_LANGSUNG_CONTOH,
  PETUGAS_LAPORAN_LANGSUNG,
  kalenderLaporanLangsung,
  kasusBeratDariRegister,
  type KasusBeratWilayah,
  type KirimanLaporanBerat,
  type PilotPesantren,
} from "@/lib/himayah/demo/wilayah";
import type { WorkCalendar } from "@/lib/himayah/workdays";
import { NOW_MS, usePilotRows, type LaporanTertunggak, type Wilayah } from "@/components/features/pantauan/model";
import { usePantauan } from "@/components/features/pantauan/pantauan-store";

/* ------------------------------------------------------------------ */
/* Laporan langsung                                                     */
/* ------------------------------------------------------------------ */

export interface LaporanLangsung {
  record: CaseRecord;
  /** Nomor register laporan langsung Kankemenag */
  nomor: string;
  /** Nomor kasus di register pesantren, bila laporan juga ditangani Satgas pesantren */
  nomorPesantren?: string;
  pesantren?: PilotPesantren;
  /** Disimpan di modul ini (pesantren lain), bukan di penyimpanan kasus contoh */
  lokal: boolean;
  /**
   * Hanya ada di register Kankemenag: pelapor memilih langsung ke Kankemenag, jadi pesantren tidak boleh
   * tahu laporannya ada, termasuk lewat jejak akses.
   */
  milikKankemenag: boolean;
  jalur: string;
  kalender: { calendar: WorkCalendar; label: string };
}

function jalurOf(record: CaseRecord): string {
  if (record.terlapor.kedudukan === "pimpinan") return "Terlapor pimpinan pesantren";
  if (record.terlapor.kedudukan === "ketua_satgas") return "Terlapor Ketua Satgas";
  if (record.terlapor.kedudukan === "anggota_satgas") return "Terlapor anggota Satgas";
  if (record.channel === "kankemenag") return "Pelapor memilih langsung ke Kankemenag";
  return "Diteruskan ke Kankemenag";
}

/** Laporan langsung, terlama di atas, bernomor register Kankemenag menurut urutan diterima. */
export function useLaporanLangsung(): LaporanLangsung[] {
  const cases = useAllCases();
  const { kasusLokal } = usePantauan();
  const rows = usePilotRows();
  return useMemo(() => {
    const dariRegister = cases.filter((record) => record.diteruskanKankemenag).map((record) => ({ record, lokal: false }));
    const lokal = LAPORAN_LANGSUNG_CONTOH.map((record) => ({ record: { ...record, ...kasusLokal[record.id] }, lokal: true }));
    return [...dariRegister, ...lokal]
      .sort((a, b) => Date.parse(a.record.receivedAt) - Date.parse(b.record.receivedAt))
      .map(({ record, lokal: isLokal }, index) => {
        const milikKankemenag = isLokal || record.channel === "kankemenag";
        return {
          record,
          nomor: isLokal ? record.id : `LL-2026-${String(index + 1).padStart(3, "0")}`,
          nomorPesantren: milikKankemenag ? undefined : record.id,
          pesantren: rows.find((row) => row.id === record.pesantrenId),
          lokal: isLokal,
          milikKankemenag,
          jalur: jalurOf(record),
          kalender: kalenderLaporanLangsung(record),
        };
      });
  }, [cases, kasusLokal, rows]);
}

/** Petugas lengkap bila ada minimal satu laki-laki dan satu perempuan (keputusan 2). */
export function petugasLengkap(petugas: { jenisKelamin: "L" | "P" }[]): boolean {
  return petugas.some((item) => item.jenisKelamin === "L") && petugas.some((item) => item.jenisKelamin === "P");
}

export const KANTOR_LAPORAN_LANGSUNG = PETUGAS_LAPORAN_LANGSUNG.kantor;

/* ------------------------------------------------------------------ */
/* Laporan kasus berat                                                  */
/* ------------------------------------------------------------------ */

export interface ItemLaporanBerat {
  id: string;
  kasus: KasusBeratWilayah;
  kiriman: KirimanLaporanBerat;
  pesantren: PilotPesantren;
  /** Pengirim laporan: pesantren, atau Kankemenag untuk laporan langsung */
  pengirim: string;
  /** Laporan belum masuk dan batasnya sudah lewat */
  terlambat: boolean;
}

/**
 * Kotak masuk laporan kasus berat menurut cakupan: dari register contoh PP Darul Hikmah, pesantren
 * pilot lain, dan laporan langsung yang ditangani Kankemenag (untuk Kanwil dan Ditjen).
 */
export function useLaporanBerat(wilayah: Wilayah): ItemLaporanBerat[] {
  const cases = useAllCases();
  const langsung = useLaporanLangsung();
  return useMemo(() => {
    const ids = new Set(wilayah.rows.map((row) => row.id));
    const daftar: { kasus: KasusBeratWilayah; pengirim?: string }[] = [];
    for (const record of cases) {
      if (!ids.has(record.pesantrenId) || record.channel === "kankemenag") continue;
      const kasus = kasusBeratDariRegister(record, PESANTREN_CALENDAR);
      if (kasus) daftar.push({ kasus });
    }
    for (const kasus of KASUS_BERAT_WILAYAH) if (ids.has(kasus.pesantrenId)) daftar.push({ kasus });
    if (wilayah.role !== "kankemenag") {
      for (const item of langsung) {
        if (!item.milikKankemenag || !ids.has(item.record.pesantrenId) || !item.record.laporanBerat?.kejadianSentAt) continue;
        const kasus = kasusBeratDariRegister(item.record, item.kalender.calendar);
        if (kasus) daftar.push({ kasus: { ...kasus, pengirim: KANTOR_LAPORAN_LANGSUNG }, pengirim: KANTOR_LAPORAN_LANGSUNG });
      }
    }

    return daftar.flatMap(({ kasus, pengirim }) => {
      const pesantren = wilayah.rows.find((row) => row.id === kasus.pesantrenId);
      if (!pesantren) return [];
      return kasus.laporan
        .filter((kiriman) => !(pengirim && !kiriman.sentAt))
        .map((kiriman) => ({
          id: `${kasus.pesantrenId}:${kiriman.id}`,
          kasus,
          kiriman,
          pesantren,
          pengirim: pengirim ?? pesantren.nama,
          terlambat: !kiriman.sentAt && Date.parse(kiriman.dueAt) < NOW_MS,
        }));
    });
  }, [cases, langsung, wilayah]);
}

/** Laporan kasus berat yang batasnya lewat tetapi belum masuk, untuk peringatan dini. */
export function tertunggakDari(items: ItemLaporanBerat[]): LaporanTertunggak[] {
  return items.filter((item) => item.terlambat).map((item) => ({ pesantrenId: item.pesantren.id, judul: item.kiriman.judul, dueAt: item.kiriman.dueAt }));
}
