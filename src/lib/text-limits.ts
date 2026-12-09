import { formatNumber } from "@/lib/formatters";

/**
 * Batas panjang isian teks bebas, sama dengan batas database (D-134, D-141). Batas di layar boleh
 * lebih pendek daripada batas database, tidak boleh lebih panjang. Kuncinya nama kolom atau
 * parameter fungsi di database, karena kontrak backend memakai nama itu: nanti angkanya bisa
 * diganti `maxLength` dari kontrak OpenAPI tanpa mengubah pemakainya.
 *
 * Panjang dihitung per karakter (titik kode Unicode, seperti `char_length()`) sesudah spasi tepi
 * dibuang. `maxlength` HTML menghitung satuan UTF-16, jadi untuk emoji dan aksara di luar bidang
 * dasar hitungannya lebih ketat daripada database; itu aman. Nilai yang terlalu panjang ditolak
 * dengan pesan per isian, tidak dipotong diam-diam (backend-guide bagian 3).
 */

/**
 * Batas panjang isian teks bebas per kolom, mis. `"tabel.kolom": 500`. Isi sesuai batas database
 * HIMAYAH; batas di layar boleh lebih pendek daripada batas database, tidak boleh lebih panjang.
 */
export const TEXT_LIMITS = {
  // Contoh untuk katalog `/ui-kit`.
  "example.note": 1000,
} as const satisfies Record<string, number>;

export type TextLimitKey = keyof typeof TEXT_LIMITS;

/** Panjang teks per karakter sesudah spasi tepi dibuang, seperti `char_length(btrim(teks))`. */
export function textLength(value: string | null | undefined): number {
  return value ? Array.from(value.trim()).length : 0;
}

export function isTextTooLong(value: string | null | undefined, limit: number): boolean {
  return textLength(value) > limit;
}

/** Pesan galat per isian, mis. "Alasan paling panjang 1.000 karakter". */
export function textLimitMessage(label: string, limit: number): string {
  return `${label} paling panjang ${formatNumber(limit)} karakter`;
}

/** Galat panjang isian, atau null bila muat. */
export function validateTextLength(
  value: string | null | undefined,
  limit: number,
  label: string
): string | null {
  return isTextTooLong(value, limit) ? textLimitMessage(label, limit) : null;
}

/** Satu pemeriksaan panjang: kunci galat form, nilai, batas, dan label isiannya. */
export type TextLimitCheck<K extends string = string> = readonly [
  key: K,
  value: string | null | undefined,
  limit: number,
  label: string,
];

/**
 * Menambah galat panjang ke `errors` untuk tiap isian yang terlalu panjang. Isian yang sudah punya
 * galat lain, mis. wajib diisi, tidak ditimpa.
 */
export function checkTextLimits<K extends string>(
  errors: Partial<Record<K, string>>,
  checks: readonly TextLimitCheck<K>[]
): void {
  for (const [key, value, limit, label] of checks) {
    if (errors[key]) continue;
    const message = validateTextLength(value, limit, label);
    if (message) errors[key] = message;
  }
}
