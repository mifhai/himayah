const EMPTY = "—";

type NumericValue = number | null | undefined;

function isNumeric(value: NumericValue): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export function formatNumber(value: NumericValue, locale = "id-ID"): string {
  if (!isNumeric(value)) return EMPTY;
  return new Intl.NumberFormat(locale).format(value);
}

/** Rincian jenis kelamin untuk keterangan kartu, mis. "2 laki-laki · 2 perempuan" (R-15). */
export function formatGender(male: NumericValue, female: NumericValue): string {
  return `${formatNumber(male)} laki-laki · ${formatNumber(female)} perempuan`;
}

export function formatCompact(value: NumericValue): string {
  if (!isNumeric(value)) return EMPTY;
  return new Intl.NumberFormat("id-ID", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

/** Persen cara Indonesia: koma sebagai pemisah desimal, dan tanpa ",0" untuk bilangan bulat. */
const percent = (value: number) =>
  `${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(value)}%`;

export function formatDelta(value: NumericValue): string {
  if (!isNumeric(value)) return EMPTY;
  const sign = value > 0 ? "+" : "";
  return `${sign}${percent(value)}`;
}

/** Rupiah utuh tanpa spasi, mis. "Rp200.000.000" (R-13). */
export function formatCurrency(value: NumericValue): string {
  if (!isNumeric(value)) return EMPTY;
  const formatted = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(Math.abs(value));
  return `${value < 0 ? "-" : ""}Rp${formatted}`;
}

const RUPIAH_UNIT = [
  { limit: 1e12, name: "triliun" },
  { limit: 1e9, name: "miliar" },
  { limit: 1e6, name: "juta" },
] as const;

/**
 * Rupiah ringkas untuk kartu, satuannya ditulis lengkap: "Rp200 juta", "Rp4,7 miliar" (R-13). "M"
 * tidak dipakai karena mudah terbaca juta. Di bawah satu juta ditulis utuh.
 */
export function formatCompactRupiah(value: NumericValue): string {
  if (!isNumeric(value)) return EMPTY;
  const unit = RUPIAH_UNIT.find(({ limit }) => Math.abs(value) >= limit);
  if (!unit) return formatCurrency(value);
  const formatted = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(
    Math.abs(value) / unit.limit
  );
  return `${value < 0 ? "-" : ""}Rp${formatted} ${unit.name}`;
}

export function formatPercent(value: NumericValue): string {
  if (!isNumeric(value)) return EMPTY;
  return percent(value);
}

/**
 * Zona waktu semua tanggal dan jam di layar: WIB, seperti batas tanggal di server (keputusan V-8;
 * R-28 audit produk). Jam perangkat di Papua atau di luar negeri tidak menggeser tanggal.
 */
export const TIME_ZONE = "Asia/Jakarta";

/** Hari dan tanggal lengkap, mis. "Rabu, 9 Desember 2026". */
export function formatDayId(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: TIME_ZONE }).format(date);
}

/** Tanggal pendek tanpa tahun untuk tempat sempit, mis. "3 Des". */
export function formatShortDateId(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: TIME_ZONE }).format(date);
}

/** Jam dan menit tanpa zona waktu, untuk kolom jam yang keterangannya sudah ada, mis. "10.30". */
export function formatClockId(iso: string | null | undefined): string {
  if (!iso) return EMPTY;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return EMPTY;
  return new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: TIME_ZONE }).format(date);
}

/** Jam saja, untuk daftar yang sudah dikelompokkan per tanggal, mis. "10.30 WIB". "WIB" tidak pernah pindah baris sendirian. */
export function formatTimeId(iso: string | null | undefined): string {
  const clock = formatClockId(iso);
  return clock === EMPTY ? EMPTY : `${clock}\u00a0WIB`;
}

export function formatDateId(
  iso: string | null | undefined,
  withTime = false
): string {
  if (!iso) return EMPTY;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return EMPTY;
  const text = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    // Bulan ditulis lengkap, juga bersama jam: "30 Oktober 2026, 02.00 WIB" (R-14).
    month: "long",
    year: "numeric",
    timeZone: TIME_ZONE,
  }).format(date);
  return withTime ? `${text}, ${formatTimeId(iso)}` : text;
}

/** Batas hitungan lencana yang ditulis apa adanya; 100 ke atas ditulis "99+". */
export const COUNT_CAP = 100;

/**
 * Angka lencana dan antrean. Hitungan admin di `GET /counts` bertutup 100, dan 100 berarti seratus
 * atau lebih (`contract-v0.24.0`, putusan 7.92), jadi 100 ke atas ditulis "99+", bukan "100". Untuk
 * hitungan tepat yang lebih dari 99 tulisan itu tetap benar.
 */
export function formatCount(value: number): string {
  return value >= COUNT_CAP ? "99+" : String(value);
}

/** Daftar nama dalam satu kalimat, mis. "7A, 7B, dan 3 lainnya". */
export function formatNameList(names: string[], max = 5): string {
  const shown = names.slice(0, max);
  const rest = names.length - shown.length;
  if (rest > 0) return `${shown.join(", ")}, dan ${rest} lainnya`;
  if (shown.length < 2) return shown.join("");
  return `${shown.slice(0, -1).join(", ")} dan ${shown.at(-1)}`;
}

/**
 * Huruf pertama dikecilkan, untuk nama pilihan yang disebut di tengah kalimat. Singkatan di dalamnya tetap: "Anggota
 * Satgas PPK pesantren" menjadi "anggota Satgas PPK pesantren".
 */
export function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}
