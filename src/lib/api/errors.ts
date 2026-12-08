/** Galat per kolom dari server, untuk ditandai di field form. */
export interface ApiFieldError {
  field: string;
  message: string;
  /** Kode galat isian dari server (`FieldError.code`, mis. `rule_violation`, `not_allowed`, `duplicate`); `null` bila tidak dikirim */
  code?: string | null;
}

interface ApiErrorInit {
  /** Status HTTP. 0 berarti respons tidak pernah sampai. */
  status: number;
  code?: string;
  message?: string;
  fieldErrors?: ApiFieldError[];
  requestId?: string | null;
  retryAfterMs?: number | null;
  versionScope?: string | null;
}

const CODE_MESSAGES: Record<string, string> = {
  network: "Tidak dapat terhubung ke server. Periksa koneksi Anda.",
  timeout: "Server terlalu lama merespons. Coba lagi.",
  invalid_response: "Server mengirim data yang tidak dapat dibaca. Muat ulang halaman.",
  query_timeout: "Server terlalu lama memproses permintaan ini. Persempit pencarian atau coba lagi nanti.",
  outcome_unknown: "Hasil penyimpanan tidak bisa dipastikan. Muat ulang sebelum mengirim lagi.",
};

const STATUS_MESSAGES: Record<number, string> = {
  401: "Sesi Anda berakhir. Silakan masuk lagi.",
  403: "Anda tidak memiliki akses ke data ini.",
  404: "Data tidak ditemukan.",
  409: "Data sudah berubah. Muat ulang lalu coba lagi.",
  412: "Data ini sudah diubah sejak Anda membukanya. Muat ulang lalu ulangi perubahan Anda.",
  // 428 berarti klien lupa mengirim versi data, bukan salah pengguna.
  428: "Versi data tidak terbaca. Muat ulang halaman lalu coba lagi.",
  429: "Terlalu banyak permintaan. Coba lagi sebentar lagi.",
};

function defaultMessage(status: number, code: string | undefined) {
  if (code && CODE_MESSAGES[code]) return CODE_MESSAGES[code];
  return STATUS_MESSAGES[status] ?? "Terjadi kesalahan pada server. Coba lagi.";
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string | null;
  readonly fieldErrors: ApiFieldError[];
  /** Dicantumkan saat melapor, supaya log server mudah dilacak */
  readonly requestId: string | null;
  /** Jeda yang diminta server lewat header Retry-After */
  readonly retryAfterMs: number | null;
  /** 412: lingkup versi yang basi, supaya layar memuat ulang modul itu (47-c). */
  readonly versionScope: string | null;

  constructor({
    status,
    code,
    message,
    fieldErrors,
    requestId,
    retryAfterMs,
    versionScope,
  }: ApiErrorInit) {
    super(message ?? defaultMessage(status, code));
    this.name = "ApiError";
    this.status = status;
    this.code = code ?? null;
    this.fieldErrors = fieldErrors ?? [];
    this.requestId = requestId ?? null;
    this.retryAfterMs = retryAfterMs ?? null;
    this.versionScope = versionScope ?? null;
  }

  withVersion(versionScope: string): ApiError {
    return new ApiError({
      status: this.status,
      code: this.code ?? undefined,
      message: this.message,
      fieldErrors: this.fieldErrors,
      requestId: this.requestId,
      retryAfterMs: this.retryAfterMs,
      versionScope,
    });
  }
}

/**
 * Kode yang tidak diulang otomatis walau statusnya 5xx: `query_timeout` berarti kueri dihentikan
 * tenggat server dan akan habis lagi, `outcome_unknown` berarti tulisan mungkin sudah masuk.
 */
const NOT_RETRIED_CODES = new Set(["timeout", "query_timeout", "outcome_unknown"]);

/** Status 4xx yang bisa pulih bila diulang: permintaan kehabisan waktu, terlalu dini, atau dibatasi. */
const TRANSIENT_CLIENT_STATUSES = [408, 425, 429];

function isTransientStatus(status: number): boolean {
  return status === 0 || status >= 500 || TRANSIENT_CLIENT_STATUSES.includes(status);
}

/**
 * Penjaga klien menolak kiriman sebelum ada permintaan (BO9-02, BO12-03). Pesannya dipakai apa adanya; bukan masalah
 * koneksi, dan tidak ada yang terkirim.
 */
export class ClientRefusalError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ClientRefusalError";
  }
}

/** Tindakan yang belum tersambung di mode ini (BO9-02). */
export class UnsupportedActionError extends ClientRefusalError {
  constructor(detail: string) {
    super(`Tindakan ini belum tersambung: ${detail}`);
    this.name = "UnsupportedActionError";
  }
}

export function isExpiredSession(error: unknown): error is ApiError {
  return error instanceof ApiError && error.status === 401;
}

/**
 * Hanya galat sementara yang layak diulang. Galat 4xx tetap gagal bila diulang,
 * dan timeout berarti server kewalahan, jadi mengulangnya hanya melipatgandakan beban.
 */
export function isRetryableError(error: unknown): boolean {
  if (!(error instanceof ApiError) || NOT_RETRIED_CODES.has(error.code ?? "")) return false;
  return isTransientStatus(error.status);
}

/** Galat yang tidak pulih dengan mengulang, seperti akses ditolak. */
export function isPermanentError(error: unknown): boolean {
  return error instanceof ApiError && error.status >= 400 && !isTransientStatus(error.status);
}

/**
 * Arti galat tulisan bagi layar (kontrak `api/README.md`, galat dan idempotensi):
 * - `saved_unknown_reload`: `outcome_unknown`. Tulisan mungkin sudah masuk, tetapi kunci idempotensi
 *   tidak tercatat server, jadi kunci dibuang dan layar memuat ulang sebelum pengguna mengirim lagi.
 * - `maybe_saved_same_key`: jawaban tidak sampai (status 0, `timeout`) atau 5xx lain seperti 503.
 *   Kiriman ulang memakai kunci yang sama, dan server mengenalinya.
 * - `reload_then_retry`: 409 `stale_data`/`conflict` dan 412. Tidak tersimpan; rekamannya dimuat ulang.
 * - `not_saved`: `query_timeout` dan 4xx lain. Tidak tersimpan, tidak ada yang perlu dimuat ulang.
 */
export type WriteOutcome =
  | "saved_unknown_reload"
  | "maybe_saved_same_key"
  | "reload_then_retry"
  | "not_saved";

export function writeOutcome(error: unknown): WriteOutcome {
  if (!(error instanceof ApiError)) return "not_saved";
  if (error.code === "outcome_unknown") return "saved_unknown_reload";
  if (error.code === "query_timeout") return "not_saved";
  if (error.status === 0 || error.status >= 500) return "maybe_saved_same_key";
  if (error.status === 409 || error.status === 412) return "reload_then_retry";
  return "not_saved";
}

/** Jawaban tidak pasti: permintaan bisa saja sudah diproses server. */
export function isUncertainOutcome(error: unknown): boolean {
  const outcome = writeOutcome(error);
  return outcome === "saved_unknown_reload" || outcome === "maybe_saved_same_key";
}

/** Satu isian bertitik dari `errors[].field`: "student_ids.2", "files.0.file_id". */
export interface ItemField {
  list: string;
  index: number;
  rest: string | null;
}

/** "student_ids.2" -> { list: "student_ids", index: 2, rest: null }. Null bila bukan isian butir. */
export function parseItemField(field: string): ItemField | null {
  const match = /^([^.]+)\.(\d+)(?:\.(.+))?$/.exec(field);
  if (!match?.[1] || !match[2]) return null;
  return { list: match[1], index: Number(match[2]), rest: match[3] ?? null };
}

/** Galat per butir untuk satu larik permintaan: indeks butir -> pesan pertama. */
export function itemErrors(error: unknown, list: string): Map<number, string> {
  const result = new Map<number, string>();
  if (!(error instanceof ApiError)) return result;
  for (const { field, message } of error.fieldErrors) {
    const item = parseItemField(field);
    if (item?.list === list && !result.has(item.index)) result.set(item.index, message);
  }
  return result;
}

/** Sama dengan `itemErrors`, tetapi langsung ke id yang dikirim pada indeks itu. Indeks asing dibuang. */
export function itemErrorsById<Id>(
  error: unknown,
  list: string,
  sentIds: readonly Id[]
): Map<Id, string> {
  const result = new Map<Id, string>();
  for (const [index, message] of itemErrors(error, list)) {
    if (index < sentIds.length) result.set(sentIds[index] as Id, message);
    else reportDrift(`Galat butir ${list} di luar kiriman`, index);
  }
  return result;
}

/**
 * Galat per kolom dari server. Nama aslinya tetap ada di samping versi camelCase,
 * karena state form ada yang mengikuti nama kolom server, seperti profil lembaga.
 */
export function toFieldErrorMap(errors: ApiFieldError[]): Record<string, string> {
  const camelCase = (field: string) =>
    field.replace(/_([a-z])/g, (_match, letter: string) => letter.toUpperCase());
  return Object.fromEntries(
    errors.flatMap(({ field, message }) => [
      [field, message],
      [camelCase(field), message],
    ])
  );
}

/** Pesan untuk pengguna. Galat kode program tidak ditampilkan apa adanya. */
export function errorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
}

const driftScope: string[] = [];
const reportedDrift = new Set<string>();

/** Menandai lokasi pembacaan, supaya catatan penyimpangan menyebut endpoint dan kolomnya. */
export function withDriftScope<T>(label: string, read: () => T): T {
  driftScope.push(label);
  try {
    return read();
  } finally {
    driftScope.pop();
  }
}

/**
 * Respons menyimpang dari kontrak: layar tetap jalan, penyimpangannya dicatat di
 * sini. Tiap lokasi dicatat sekali, supaya satu kolom di ribuan baris tidak
 * membanjiri log. Isi nilainya tidak ikut dicatat karena bisa berupa data pribadi.
 */
export function reportDrift(message: string, detail?: unknown): void {
  const location = [...driftScope, message].join(" > ");
  if (reportedDrift.has(location)) return;
  reportedDrift.add(location);
  console.warn(`[api] ${location}`, detail);
}

export function clearDriftReports(): void {
  reportedDrift.clear();
}

/** Rekaman yang tidak ada bukan galat: halaman detail menampilkan 404 dari nilai null. */
export async function nullIfNotFound<T>(request: Promise<T>): Promise<T | null> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

function readFieldErrors(value: unknown): ApiFieldError[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item: unknown) => {
    const { field, message, code } = (item ?? {}) as { field?: unknown; message?: unknown; code?: unknown };
    return typeof field === "string" && typeof message === "string" ? [{ field, message, code: typeof code === "string" ? code : null }] : [];
  });
}

/** Retry-After berisi jumlah detik atau tanggal HTTP. */
function parseRetryAfter(value: string | null): number | null {
  if (!value) return null;
  const seconds = Number(value);
  if (Number.isFinite(seconds)) return Math.max(seconds, 0) * 1_000;
  const date = Date.parse(value);
  return Number.isNaN(date) ? null : Math.max(date - Date.now(), 0);
}

/** Baca badan galat format RFC 9457. Badan lain tetap menghasilkan pesan bawaan. */
export async function readApiError(response: Response): Promise<ApiError> {
  const body: unknown = await response.json().catch(() => null);
  const problem = (body ?? {}) as {
    detail?: unknown;
    title?: unknown;
    code?: unknown;
    errors?: unknown;
  };
  const code = typeof problem.code === "string" ? problem.code : undefined;
  // Pesan 5xx bisa memuat detail internal server, jadi hanya pesan 4xx yang ditampilkan. Kecuali
  // `outcome_unknown`: kontrak menulis `detail`-nya untuk pengguna (apa yang harus dicek).
  const shown =
    response.status < 500 ? [problem.detail, problem.title] : code === "outcome_unknown" ? [problem.detail] : [];
  const message = shown.find((value): value is string => typeof value === "string" && value !== "");

  return new ApiError({
    status: response.status,
    code,
    message,
    fieldErrors: readFieldErrors(problem.errors),
    requestId: response.headers.get("x-request-id"),
    retryAfterMs: parseRetryAfter(response.headers.get("retry-after")),
  });
}
