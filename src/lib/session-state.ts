/**
 * Keadaan tampilan yang diingat selama tab browser terbuka: saringan, pencarian, urutan, dan
 * halaman sebuah daftar, atau bagian yang sedang dibuka di sebuah tab. Dengan ini daftar tampil
 * seperti saat ditinggalkan sesudah membuka detail lalu kembali, berpindah tab, atau memuat ulang.
 *
 * Disimpan di sessionStorage, bukan di alamat: teks pencarian bisa berisi nama atau NIK, dan alamat
 * ikut tercatat di riwayat browser dan log server. Isinya dihapus saat keluar atau berganti akun
 * (`clearSessionStates`).
 *
 * Yang disimpan di sini keadaan tampilan dan draf pekerjaan yang belum diterapkan, mis. keputusan
 * naik kelas (`GradePromotionDraft`), bukan data lembaga. Draf merujuk orang lewat id, tanpa nama dan NIK,
 * dan hanya memuat yang diketik operator di alur itu.
 */
const PREFIX = "sirama_ui_daftar:";

const listeners = new Set<() => void>();
/** Pengganti selama halaman terbuka bila penyimpanan browser diblokir, dan tempat kunci `memoryOnlyKey`. */
const memory = new Map<string, string>();

const MEMORY_ONLY = "memori:";

/**
 * Kunci yang hanya disimpan di memori halaman, tidak pernah di sessionStorage (asas data pribadi modul 4,
 * rancangan 5.2; 4-a0): kata cari daftar orang bisa berisi NIK atau nama. Nilainya bertahan saat berpindah
 * halaman di dalam aplikasi (kembali dari rincian), hilang saat halaman dimuat ulang, dan dihapus saat keluar.
 */
export function memoryOnlyKey(key: string): string {
  return MEMORY_ONLY + key;
}

function notify() {
  for (const listener of listeners) listener();
}

export function subscribeSessionState(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Teks JSON yang tersimpan untuk `key`, atau `null` bila belum ada. */
export function readSessionState(key: string): string | null {
  if (key.startsWith(MEMORY_ONLY)) return memory.get(key) ?? null;
  try {
    return sessionStorage.getItem(PREFIX + key);
  } catch {
    return memory.get(key) ?? null;
  }
}

/** Simpan keadaan untuk `key`; `null` menghapusnya. */
export function writeSessionState(key: string, value: unknown): void {
  const text = value === null || value === undefined ? null : JSON.stringify(value);
  if (key.startsWith(MEMORY_ONLY)) {
    if (text === null) memory.delete(key);
    else memory.set(key, text);
    notify();
    return;
  }
  try {
    if (text === null) sessionStorage.removeItem(PREFIX + key);
    else sessionStorage.setItem(PREFIX + key, text);
  } catch {
    if (text === null) memory.delete(key);
    else memory.set(key, text);
  }
  notify();
}

/** Isi yang rusak atau bukan JSON dianggap belum ada. */
export function parseSessionState<T>(text: string | null): T | undefined {
  if (text === null) return undefined;
  try {
    return JSON.parse(text) as T;
  } catch {
    return undefined;
  }
}

/** Hapus semua keadaan tersimpan, supaya pencarian akun sebelumnya tidak terbawa ke akun berikutnya. */
export function clearSessionStates(): void {
  memory.clear();
  try {
    for (let index = sessionStorage.length - 1; index >= 0; index -= 1) {
      const key = sessionStorage.key(index);
      if (key?.startsWith(PREFIX)) sessionStorage.removeItem(key);
    }
  } catch {
    // Penyimpanan diblokir: yang di memori sudah dihapus.
  }
  notify();
}
