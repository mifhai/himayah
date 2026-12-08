import { toast } from "sonner";
import * as z from "zod/mini";
import { reportDrift, withDriftScope } from "@/lib/api/errors";

/**
 * Pembaca respons yang longgar. Layar lebih baik menampilkan satu kolom kosong
 * daripada jatuh karena satu nilai, jadi hanya kolom identitas yang boleh
 * menggagalkan rekaman. Tetapi nilai yang tidak diketahui tidak boleh terbaca
 * sebagai nilai nyata: angka kosong tetap null dan pilihan baru tetap "unknown".
 *
 * Memakai zod/mini karena skema akan dimuat di tiap halaman: ukurannya jauh
 * lebih kecil daripada zod biasa dan bentuk skemanya tetap sama.
 */
export const UNKNOWN = "unknown";

const DROPPED_ROWS_MESSAGE =
  "Sebagian data tidak dapat ditampilkan. Hubungi admin bila ada data yang terasa hilang.";

type Shape = Record<string, z.ZodMiniType>;

function drifted<T>(fallback: T, input: unknown): T {
  reportDrift("Nilai tidak sesuai", typeof input);
  return fallback;
}

function notifyDroppedRows(): void {
  toast.warning(DROPPED_ROWS_MESSAGE, { id: DROPPED_ROWS_MESSAGE });
}

/** Rekaman. Seperti z.object kolom tak dikenal diabaikan, dan nama kolom ikut tercatat. */
export function recordOf<S extends Shape>(shape: S) {
  return z.pipe(
    z.unknown(),
    z.transform((value, ctx): { [K in keyof S]: z.output<S[K]> } => {
      const input = Object(value) as Record<string, unknown>;
      const output: Record<string, unknown> = {};
      for (const [key, schema] of Object.entries(shape)) {
        const field = withDriftScope(key, () => schema.safeParse(input[key]));
        if (!field.success) {
          ctx.issues.push({ code: "custom", message: `Kolom ${key} tidak sesuai`, input: value });
          return z.NEVER;
        }
        output[key] = field.data;
      }
      return output as { [K in keyof S]: z.output<S[K]> };
    })
  );
}

/** Kolom boleh kosong: null, hilang, atau tipenya salah dibaca sebagai null. */
export function optional<T extends z.ZodMiniType>(schema: T) {
  return z.pipe(
    z.catch(z.nullish(schema), ({ input }) => drifted(null, input)),
    z.transform((value) => value ?? null)
  );
}

/**
 * Seperti `optional`, tetapi bentuk yang salah (drift) dibedakan dari null asli: hasilnya `UNREADABLE` (UN7c-04, pola
 * BO36), supaya layar bisa menulis "belum diisi" untuk null dan "tidak terbaca" hanya untuk drift.
 */
export function optionalOrUnreadable<T extends z.ZodMiniType>(schema: T) {
  return z.pipe(
    z.catch(z.union([z.nullish(schema), z.literal(UNREADABLE)]), ({ input }) => drifted(UNREADABLE as typeof UNREADABLE, input)),
    z.transform((value) => value ?? null)
  );
}

/** Teks yang selalu tampil: null, hilang, atau tipenya salah memakai pengganti. */
export function text(fallback = "") {
  return z.catch(z.string(), ({ input }) =>
    input == null ? fallback : drifted(fallback, input)
  );
}

/** Tanda nilai yang ada di jawaban tetapi tidak terbaca (drift), dibedakan dari `null` asli kontrak. */
export const UNREADABLE = "unreadable";

/** Angka berarti dari kontrak yang boleh `null` (uang, luas): `null` asli, angka, atau tidak terbaca. */
export type ReadNumber = number | null | typeof UNREADABLE;

/**
 * Angka `nullable` yang `null`-nya berarti (BO39-02): uang "berupa barang", luas "belum diisi". Angka dalam teks
 * tidak diterima (uang dan luas dikirim sebagai angka JSON); nilai lain, termasuk kolom yang hilang, dilaporkan
 * sebagai drift dan terbaca `UNREADABLE`, bukan `null` asli dan bukan 0.
 */
export function nullableNumber() {
  return z.pipe(
    z.unknown(),
    z.transform((value): ReadNumber => {
      if (value === null) return null;
      return typeof value === "number" && Number.isFinite(value) ? value : drifted(UNREADABLE, value);
    })
  );
}

/** Jumlah: angka dalam teks tetap terbaca, dan yang tidak diketahui null, bukan 0. */
export function count() {
  return z.pipe(
    z.unknown(),
    z.transform((value): number | null => {
      const input = typeof value === "string" ? value.trim() : value;
      if (input == null || input === "") return null;
      const number = typeof input === "string" ? Number(input) : input;
      return typeof number === "number" && Number.isFinite(number)
        ? number
        : drifted(null, value);
    })
  );
}

/**
 * Jumlah yang `null`-nya berarti "belum diisi" (BO41-09, pekerja dan santri unit usaha): seperti `count`, tetapi nilai
 * yang ada dan tidak terbaca menjadi `UNREADABLE`, bukan `null`, supaya tidak ditulis "Belum diisi".
 */
export function nullableCount() {
  return z.pipe(
    z.unknown(),
    z.transform((value): ReadNumber => {
      const input = typeof value === "string" ? value.trim() : value;
      if (input === null || input === undefined) return null;
      const number = typeof input === "string" && input !== "" ? Number(input) : input;
      return typeof number === "number" && Number.isFinite(number) ? number : drifted(UNREADABLE, value);
    })
  );
}

/**
 * Pilihan tetap. Nilai baru dari server menjadi "unknown", bukan salah satu nilai
 * nyata, jadi label dan ikonnya wajib menyediakan keadaan "Tidak dikenal".
 */
export function oneOf<T extends string>(values: readonly T[]) {
  const allowed = new Set<string>(values);
  return z.pipe(
    z.unknown(),
    z.transform((value): T | typeof UNKNOWN => {
      if (typeof value === "string" && allowed.has(value)) return value as T;
      return value == null ? UNKNOWN : drifted(UNKNOWN, value);
    })
  );
}

/** Tanggal. Go menulis tanggal kosong sebagai 0001-01-01, jadi dibaca sebagai null. */
export function dateText() {
  return z.pipe(
    optional(z.string()),
    z.transform((value) => {
      if (!value || value.startsWith("0001-01-01")) return null;
      return Number.isNaN(Date.parse(value)) ? drifted(null, value) : value;
    })
  );
}

/**
 * Daftar. Go menulis slice kosong sebagai null, jadi null dibaca sebagai daftar
 * kosong. Baris rusak dibuang satu per satu dan pengguna diberi tahu, supaya
 * data yang hilang dari tabel tidak didaftarkan ulang. Kalau semua baris rusak,
 * bentuk responsnya yang berubah, jadi tetap menjadi galat, bukan "belum ada data".
 */
export function listOf<T extends z.ZodMiniType>(item: T, { quiet = false } = {}) {
  return z.pipe(
    z.unknown(),
    z.transform((value, ctx): z.output<T>[] => {
      if (value == null) return [];
      const fail = (message: string) => {
        ctx.issues.push({ code: "custom", message, input: value });
        return z.NEVER;
      };
      if (!Array.isArray(value)) return fail("Bukan daftar");

      const rows: z.output<T>[] = [];
      for (const entry of value) {
        const row = item.safeParse(entry);
        if (row.success) rows.push(row.data);
        else reportDrift("Baris rusak dibuang", row.error.issues);
      }
      if (value.length > 0 && rows.length === 0) return fail("Semua baris rusak");
      if (rows.length < value.length && !quiet) notifyDroppedRows();
      return rows;
    })
  );
}

/** Daftar di dalam rekaman: kalau rusak total cukup kosong, rekamannya tetap tampil. */
export function nestedListOf<T extends z.ZodMiniType>(item: T) {
  return z.catch(listOf(item), ({ input }) => {
    notifyDroppedRows();
    return drifted([], input);
  });
}

/** Halaman daftar berkursor kontrak: `{ items, next_cursor }`. */
export interface CursorPage<T> {
  items: T[];
  /** Null berarti halaman terakhir. */
  nextCursor: string | null;
  /**
   * Aksi tingkat daftar (mis. `create`), bila kontrak daftarnya mengirim `actions` di samping `items`. Tidak ada
   * berarti server tidak mengirimnya; rusak dibaca kosong (tombol hilang, bukan muncul) dan dicatat.
   */
  actions?: string[];
}

function listActions(value: unknown): string[] | undefined {
  if (value === undefined) return undefined;
  if (Array.isArray(value) && value.every((item) => typeof item === "string")) return value as string[];
  reportDrift("actions daftar tidak sesuai", typeof value);
  return [];
}

/**
 * Pembaca halaman berkursor (irisan 47-d). Butir rusak dibuang seperti `listOf`. `next_cursor` yang
 * hilang atau salah tipe dibaca sebagai akhir daftar dan dicatat, supaya layar tidak meminta halaman
 * yang sama berulang.
 */
export function cursorPage<T extends z.ZodMiniType>(item: T) {
  return z.pipe(
    recordOf({ items: listOf(item), next_cursor: z.unknown(), actions: z.optional(z.unknown()) }),
    z.transform(({ items, next_cursor, actions }): CursorPage<z.output<T>> => {
      const listed = listActions(actions);
      const extra = listed === undefined ? {} : { actions: listed };
      if (typeof next_cursor === "string" && next_cursor !== "") return { items, nextCursor: next_cursor, ...extra };
      if (next_cursor !== null) reportDrift("next_cursor tidak sesuai", typeof next_cursor);
      return { items, nextCursor: null, ...extra };
    })
  );
}

/** Hasil pencarian terbatas kontrak: `{ items, is_complete }`. */
export interface SearchResult<T> {
  items: T[];
  /** Salah berarti hasil terpotong: layar meminta kata cari yang lebih sempit. */
  isComplete: boolean;
}

export function searchResult<T extends z.ZodMiniType>(item: T) {
  return z.pipe(
    recordOf({ items: listOf(item), is_complete: z.unknown() }),
    z.transform(({ items, is_complete }): SearchResult<z.output<T>> => {
      if (typeof is_complete === "boolean") return { items, isComplete: is_complete };
      reportDrift("is_complete tidak sesuai", typeof is_complete);
      // Tidak diketahui dianggap terpotong, supaya layar tidak mengaku hasilnya lengkap.
      return { items, isComplete: false };
    })
  );
}
