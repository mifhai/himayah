/**
 * Kode lacak berbentuk nama bunga dan empat angka, mis. MELATI-2741 (`kodeLacakBaru` di `@/lib/himayah/kasus`). Anak sering
 * menulisnya dengan huruf kecil, spasi, atau tanpa tanda hubung, jadi tulisan itu dirapikan dulu sebelum dicari.
 */
export function normalizeKode(input: string): string {
  const compact = input.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const match = /^([A-Z]+)(\d+)$/.exec(compact);
  return match ? `${match[1]}-${match[2]}` : compact;
}

export function splitKode(kode: string): { word: string; digits: string } {
  const [word = kode, digits = ""] = kode.split("-");
  return { word, digits };
}
