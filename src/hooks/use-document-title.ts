"use client";

import { useEffect } from "react";
import { formatPageTitle } from "@/lib/page-title";

/**
 * Judul tab browser yang baru diketahui di browser, mis. nama lembaga yang sedang dibuka. Rute
 * sudah memberi judul tetapnya lewat `metadata`; hook ini menggantinya begitu datanya termuat.
 * `fallback` adalah judul tetap rute itu, dipasang selama `title` belum ada, supaya judul halaman
 * sebelumnya tidak tertinggal saat berpindah antara dua halaman berjudul tetap sama.
 *
 * Next memasang `<title>` dari metadata rute sesudah halaman tampil, dan bisa sesudah efek ini
 * berjalan, jadi judulnya dipasang ulang tiap kali isi `<head>` berubah selama halaman ini terbuka.
 * Begitu halaman ditinggalkan pengamatnya dilepas, dan judul rute berikutnya berlaku seperti biasa.
 *
 * Jangan dipakai untuk nama orang: judul tab tersimpan di riwayat browser.
 */
export function useDocumentTitle(title: string | null | undefined, fallback: string) {
  const shown = title || fallback;
  useEffect(() => {
    const wanted = formatPageTitle(shown);
    const apply = () => {
      if (document.title !== wanted) document.title = wanted;
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [shown]);
}
