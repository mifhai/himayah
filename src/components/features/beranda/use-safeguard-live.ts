"use client";

import { useMemo } from "react";
import { kodeEtikSummary, useSafeguardR1 } from "@/components/features/safeguard/safeguard-r1-store";
import { langkahAwalStatus, type LangkahStatus } from "@/lib/himayah/demo/safeguard";
import { UNSUR_KEBIJAKAN, type LangkahAwalId } from "@/lib/himayah/juknis";

/**
 * Angka SAFEGUARD terkini untuk Beranda: data contoh ditambah perubahan selama demo di halaman Kebijakan,
 * Tata Tertib, Kode Etik, dan Satgas, supaya tanda tangan atau SK baru langsung terlihat di langkah awal.
 */
export function useSafeguardLive() {
  const safeguard = useSafeguardR1();
  return useMemo(() => {
    const kodeEtik = kodeEtikSummary(safeguard.personel);
    const pasal = safeguard.tataTertib.pasal;
    const tataTertibOpen = pasal.filter((item) => item.status !== "disahkan" && item.status !== "aman").length;
    const tataTertibPending = pasal.filter((item) => item.status === "direvisi").length;
    const unsurTerisi = UNSUR_KEBIJAKAN.filter((unsur) => (safeguard.kebijakan.isi[unsur.id] ?? "").trim()).length;
    const base = langkahAwalStatus();
    const langkah: Record<LangkahAwalId, { status: LangkahStatus; bukti: string; href: string }> = {
      ...base,
      "tata-tertib": {
        status: tataTertibOpen === 0 ? "selesai" : "berjalan",
        bukti: `${pasal.length} pasal ditandai, ${tataTertibOpen} belum disahkan`,
        href: "/safeguard/tata-tertib",
      },
      satgas: {
        status: safeguard.satgas.berubahSejakSk ? "berjalan" : "selesai",
        bukti: safeguard.satgas.berubahSejakSk
          ? "Susunan berubah sejak SK terakhir; perlu SK perubahan"
          : `SK ${safeguard.satgas.skNomor}, tembusan ke Kankemenag terkirim`,
        href: "/safeguard/satgas",
      },
      "kode-etik": {
        status: kodeEtik.signed === kodeEtik.total ? "selesai" : "berjalan",
        bukti: `${kodeEtik.signed} dari ${kodeEtik.total} personel menandatangani`,
        href: "/safeguard/kode-etik",
      },
    };
    const pendingPakta = safeguard.personel.filter(
      (person) => person.rekrutmen.status === "berjalan" && person.kodeEtik.status !== "ditandatangani"
    );
    return {
      kodeEtik,
      tataTertibOpen,
      tataTertibPending,
      tataTertibTotal: pasal.length,
      tataTertibDisahkan: pasal.filter((item) => item.status === "disahkan").length,
      kebijakan: {
        status: safeguard.kebijakan.status,
        versi: safeguard.kebijakan.versi,
        unsurTerisi,
        skNomor: safeguard.kebijakan.skNomor,
      },
      langkah,
      pendingPakta,
      personel: safeguard.personel,
    };
  }, [safeguard]);
}
