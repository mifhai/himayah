/**
 * Tanggal yang diketik. Isian tanggal menerima ketikan hari/bulan/tahun, mis. "17/08/2010",
 * "17-8-2010", atau "17082010", dan menyimpannya sebagai ISO "2010-08-17". Kalender tetap ada
 * sebagai pelengkap, tetapi mengetik delapan angka jauh lebih cepat untuk tanggal lahir.
 */

const pad = (value: number, length = 2) => String(value).padStart(length, "0");

const toIso = (year: number, month: number, day: number) => `${pad(year, 4)}-${pad(month)}-${pad(day)}`;

/** ISO "2010-08-17" menjadi teks isian "17/08/2010". Nilai kosong atau rusak menjadi teks kosong. */
export function formatDateInput(iso: string | null | undefined): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? "");
  return match ? `${match[3]}/${match[2]}/${match[1]}` : "";
}

/** "2010-08-17" menjadi "17 Agustus 2010", dihitung dari komponen tanggalnya supaya tidak bergeser zona waktu. */
function describeIso(iso: string): string {
  const [year = 0, month = 1, day = 1] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(
    new Date(year, month - 1, day)
  );
}

/** Hari, bulan, dan tahun dari teks yang diketik; `null` bila bentuknya belum terbaca. */
function readParts(text: string): { day: number; month: number; year: number } | null {
  const value = text.trim();
  // Tempelan dari sumber lain sering berbentuk ISO.
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value);
  if (iso) return { year: Number(iso[1]), month: Number(iso[2]), day: Number(iso[3]) };
  // Delapan angka tanpa pemisah, mis. dari papan angka ponsel yang tidak punya garis miring.
  const compact = /^(\d{2})(\d{2})(\d{4})$/.exec(value);
  if (compact) return { day: Number(compact[1]), month: Number(compact[2]), year: Number(compact[3]) };
  const parts = /^(\d{1,2})[/.\-\s]+(\d{1,2})[/.\-\s]+(\d{4})$/.exec(value);
  if (parts) return { day: Number(parts[1]), month: Number(parts[2]), year: Number(parts[3]) };
  return null;
}

export interface DateBounds {
  /** ISO, inklusif */
  min?: string | null;
  /** ISO, inklusif */
  max?: string | null;
}

export type TypedDate =
  | { kind: "empty" }
  | { kind: "date"; iso: string }
  /** Teksnya belum bisa dipakai; `message` menjelaskan sebabnya kepada pengisi */
  | { kind: "invalid"; message: string };

/**
 * Membaca teks isian tanggal. Tanggal yang tidak ada di kalender (31/02) dan yang di luar batas
 * ditolak dengan pesan, bukan dibulatkan diam-diam ke tanggal lain.
 */
export function readTypedDate(text: string, bounds: DateBounds = {}): TypedDate {
  if (!text.trim()) return { kind: "empty" };
  const parts = readParts(text);
  if (!parts) {
    return { kind: "invalid", message: "Tulis hari/bulan/tahun, mis. 17/08/2010" };
  }
  const { day, month, year } = parts;
  const date = new Date(year, month - 1, day);
  // `Date` menggeser tanggal yang tidak ada, mis. 31 Februari menjadi 3 Maret.
  const exists =
    month >= 1 &&
    month <= 12 &&
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day;
  if (!exists) {
    return { kind: "invalid", message: `Tanggal ${pad(day)}/${pad(month)}/${year} tidak ada di kalender` };
  }
  const iso = toIso(year, month, day);
  // ISO berpanjang tetap bisa dibandingkan sebagai teks.
  if (bounds.min && iso < bounds.min) {
    return { kind: "invalid", message: `Paling awal ${describeIso(bounds.min)}` };
  }
  if (bounds.max && iso > bounds.max) {
    return { kind: "invalid", message: `Paling akhir ${describeIso(bounds.max)}` };
  }
  return { kind: "date", iso };
}

const SEPARATORS = /[/.\-\s]+/;

/**
 * Merapikan ketikan selagi mengetik: garis miring ditambahkan sendiri sesudah hari dan bulan, jadi
 * "17082010" tampil sebagai "17/08/2010" tanpa mengetik pemisah. `previous` adalah teks sebelum
 * ketikan ini; saat menghapus teksnya tidak dirapikan lagi, supaya garis miring yang baru dihapus
 * tidak muncul kembali.
 */
export function formatDateTyping(raw: string, previous = ""): string {
  const cleaned = raw.replace(/[^\d/.\-\s]/g, "");
  if (cleaned.length <= previous.length) return cleaned;

  const segments = cleaned.split(SEPARATORS);
  // Diawali tahun: tempelan ISO, dibiarkan apa adanya.
  if ((segments[0]?.length ?? 0) > 2 && segments.length > 1) return cleaned;

  if (segments.length === 1) {
    const digits = (segments[0] ?? "").slice(0, 8);
    if (digits.length < 2) return digits;
    if (digits.length < 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
  }

  const [day = "", month = "", ...rest] = segments;
  const year = rest.join("").slice(0, 4);
  // Pemisah di ujung diketik sendiri oleh pengisi, mis. "1/" untuk tanggal satu angka.
  if (segments.length === 2) {
    return month.length >= 2 ? `${day}/${month.slice(0, 2)}/${month.slice(2, 6)}` : `${day}/${month}`;
  }
  return `${day}/${month}/${year}`;
}
