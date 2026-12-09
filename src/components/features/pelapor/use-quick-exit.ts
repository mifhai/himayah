"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

/**
 * Keluar cepat dari halaman publik pelapor. Isian disembunyikan dan dibuang lebih dulu (`leaving`), baru halaman diganti
 * beranda dengan `replace`, jadi tombol Kembali di browser tidak membuka formulir lagi. Tanpa peringatan "tinggalkan
 * halaman?": anak yang sedang didekati orang harus bisa keluar seketika.
 */
export function useQuickExit() {
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);
  const leave = useCallback(() => {
    setLeaving(true);
    router.replace("/");
  }, [router]);
  return { leaving, leave };
}
