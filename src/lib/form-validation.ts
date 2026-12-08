/**
 * Validator & normalisasi untuk input bertipe khusus (telepon, NIK, NISN, NPSN,
 * email, URL, mata uang). Dipakai oleh komponen form dan form dinamis.
 */

/**
 * Panjang nomor identitas. Semuanya dikirim sebagai angka saja, kecuali NPSN yang terdiri dari
 * huruf besar dan angka, mis. "P9960123".
 */
export const DIGIT_LENGTHS = {
  nik: 16,
  kk: 16,
  nisn: 10,
  npsn: 8,
  nspp: 12,
  nip: 18,
  nuptk: 16,
  nib: 13,
} as const;

export type DigitKind = keyof typeof DIGIT_LENGTHS;

export function onlyDigits(value: string): string {
  return value.replace(/\D+/g, "");
}

/** NPSN boleh berhuruf; nomor lain angka saja. */
export function isAlphanumericKind(kind: DigitKind): boolean {
  return kind === "npsn";
}

/** Bentuk simpan: angka saja, dan untuk NPSN huruf besar dan angka saja. */
export function normalizeDigits(kind: DigitKind, value: string): string {
  return isAlphanumericKind(kind)
    ? value.toUpperCase().replace(/[^0-9A-Z]+/g, "")
    : onlyDigits(value);
}

/** Nomor yang isinya nol semua, mis. NISN atau NPWP isian asal. Database menolaknya. */
export function isAllZeros(value: string): boolean {
  return /^0+$/.test(value.trim());
}

/** Email seperti yang disimpan database: tanpa spasi tepi, huruf kecil, dan kosong menjadi null (K-80). */
export function normalizeEmail(value: string | null | undefined): string | null {
  const text = (value ?? "").trim().toLowerCase();
  return text === "" ? null : text;
}

/**
 * Galat isian NPWP, atau null bila sah. Tanda bacanya boleh diketik, mis. 01.234.567.8-901.000,
 * dan yang disimpan angkanya saja: 15 digit, atau 16 digit sejak NPWP memakai format NIK.
 */
export function validateNpwp(value: string): string | null {
  const text = value.trim();
  if (!text) return null;
  if (/[^\d\s.-]/.test(text)) return "NPWP hanya berisi angka";
  const digits = onlyDigits(text);
  if (digits.length !== 15 && digits.length !== 16) return "NPWP terdiri dari 15 atau 16 digit";
  if (isAllZeros(digits)) return "NPWP tidak boleh nol semua";
  return null;
}

/** NPWP 15 digit tampil dengan tanda baca lamanya, mis. 01.234.567.8-901.000; 16 digit apa adanya. */
export function formatNpwp(value: string): string {
  const d = onlyDigits(value);
  if (d.length !== 15) return value;
  return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}.${d.slice(8, 9)}-${d.slice(9, 12)}.${d.slice(12)}`;
}

/** Nomor HP Indonesia disimpan sebagai digit tanpa awalan: "81234567890" (tanpa 0/62). */
export function normalizePhone(value: string): string {
  let digits = onlyDigits(value);
  if (digits.startsWith("62")) digits = digits.slice(2);
  if (digits.startsWith("0")) digits = digits.slice(1);
  return digits.slice(0, 13);
}

/**
 * Bentuk baku nomor HP di jawaban form: angka dengan awalan +62, mis. "+6281234567890". Database
 * menerima angka 8 sampai 15 digit dengan tanda tambah di depan (`form_answer_problem`).
 */
export function toCanonicalPhone(value: string | null | undefined): string | null {
  const digits = normalizePhone(value ?? "");
  return digits ? `+62${digits}` : null;
}

export function isValidPhone(value: string): boolean {
  const digits = normalizePhone(value);
  return /^8\d{7,12}$/.test(digits);
}

/** Satu bunyi galat untuk semua isian nomor HP, dengan contoh (F-12). */
export const INVALID_MOBILE_MESSAGE = "Nomor HP tidak valid, mis. 0812-3456-7890";

/** Telepon lembaga boleh telepon rumah atau HP, jadi contohnya keduanya. */
export const INVALID_PHONE_MESSAGE =
  "Nomor telepon tidak valid, mis. 022-7654321 atau 0812-3456-7890";

/**
 * Telepon lembaga dalam bentuk simpan: angka saja, boleh diawali tanda tambah. Spasi, tanda hubung,
 * titik, dan kurung yang biasa diketik dibuang.
 */
export function normalizeInstitutionPhone(value: string): string {
  return value.trim().replace(/[\s().-]/g, "");
}

/**
 * Telepon lembaga: telepon rumah atau HP, 6 sampai 15 angka (`institution_phone_format_check`).
 * Berbeda dari nomor HP pribadi, yang harus diawali 8 sesudah kode negara.
 */
export function isValidInstitutionPhone(value: string): boolean {
  return /^\+?\d{6,15}$/.test(normalizeInstitutionPhone(value));
}

/**
 * Nomor yang panjangnya tepat dan sudah dalam bentuk simpan. Titik, spasi, atau huruf (kecuali
 * huruf besar di NPSN) membuatnya tidak sah, supaya yang terkirim hanya angka.
 */
export function isValidDigits(kind: DigitKind, value: string): boolean {
  const chars = isAlphanumericKind(kind) ? "[0-9A-Z]" : "[0-9]";
  return new RegExp(`^${chars}{${DIGIT_LENGTHS[kind]}}$`).test(value.trim());
}

/** Pesan galat panjang nomor, mis. "NPSN terdiri dari 8 huruf atau angka". */
export function digitLengthMessage(kind: DigitKind, label: string): string {
  const unit = isAlphanumericKind(kind) ? "huruf atau angka" : "digit angka";
  return `${label} terdiri dari ${DIGIT_LENGTHS[kind]} ${unit}`;
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

export function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value.includes("://") ? value : `https://${value}`);
    return /\.[a-z]{2,}$/i.test(url.hostname);
  } catch {
    return false;
  }
}

export function isValidYear(value: number | string): boolean {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isInteger(n) && n >= 1900 && n <= 2100;
}

/** Angka dari teks mata uang "Rp 1.250.000" → 1250000 */
export function parseCurrency(value: string): number | null {
  const digits = onlyDigits(value);
  if (!digits) return null;
  return Number(digits);
}

export function formatCurrencyInput(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return "";
  return new Intl.NumberFormat("id-ID").format(value);
}

export function parseIntOrNull(value: string): number | null {
  if (value.trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? Math.round(n) : null;
}
