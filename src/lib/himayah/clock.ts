/**
 * Jam prototipe. Semua data contoh dan hitungan tenggat memakai satu "saat ini" yang tetap, supaya
 * tampilan sama di server dan browser (tanpa selisih hidrasi) dan demo selalu menampilkan keadaan
 * yang sama. Begitu data datang dari server, ganti `demoNow()` dengan jam server.
 */
export const DEMO_NOW_ISO = "2026-12-09T09:00:00+07:00";

const DEMO_NOW_MS = Date.parse(DEMO_NOW_ISO);
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

export function demoNow(): Date {
  return new Date(DEMO_NOW_MS);
}

/** Saat tertentu sebelum "saat ini" prototipe, sebagai ISO. */
export function hoursAgo(hours: number): string {
  return new Date(DEMO_NOW_MS - hours * HOUR).toISOString();
}

/**
 * Tanggal relatif terhadap hari "saat ini" pada jam WIB tertentu, sebagai ISO. `demoAt(-3, "14:30")`
 * berarti tiga hari lalu pukul 14.30 WIB; angka positif untuk hari mendatang.
 */
export function demoAt(dayOffset: number, time = "09:00"): string {
  const base = new Date(DEMO_NOW_MS + 7 * HOUR + dayOffset * DAY).toISOString().slice(0, 10);
  return new Date(`${base}T${time}:00+07:00`).toISOString();
}

/**
 * Selisih waktu dalam kata, mis. "3 jam", "2 hari 4 jam", "kurang dari 1 jam". Tanpa tanda; pemakai
 * menambahkan "sisa" atau "lewat".
 */
export function formatDuration(ms: number): string {
  const abs = Math.abs(ms);
  if (abs < HOUR) return "kurang dari 1 jam";
  const days = Math.floor(abs / DAY);
  const hours = Math.floor((abs % DAY) / HOUR);
  if (days === 0) return `${hours} jam`;
  if (hours === 0 || days >= 7) return `${days} hari`;
  return `${days} hari ${hours} jam`;
}

/** "sisa 5 jam" atau "lewat 2 hari", dihitung dari "saat ini" prototipe. */
export function formatDueIn(dueIso: string, now: Date = demoNow()): string {
  const diff = Date.parse(dueIso) - now.getTime();
  return diff >= 0 ? `sisa ${formatDuration(diff)}` : `lewat ${formatDuration(diff)}`;
}

export const MS = { HOUR, DAY } as const;
