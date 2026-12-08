/** "Hari ini" menurut Asia/Jakarta dari jam perangkat, sebagai YYYY-MM-DD. */
export function jakartaTodayIso(now: Date = new Date()): string {
  // Bagian per bagian (`formatToParts`), tidak bergantung bentuk keluaran lokal tertentu.
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (type: "year" | "month" | "day") => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

/**
 * Tanggal Jakarta hari ini sebagai `Date` lokal (tengah hari, jam perangkat), supaya perbandingan per
 * hari memakai komponen tanggal lokal (`getFullYear`, `getDate`) memberi tanggal Jakarta itu.
 */
export function jakartaToday(now: Date = new Date()): Date {
  const [year, month, day] = jakartaTodayIso(now).split("-").map(Number) as [number, number, number];
  return new Date(year, month - 1, day, 12);
}

/** "Hari ini" untuk komponen bersama (isian tanggal, kalender). */
export function appToday(): Date {
  return jakartaToday();
}

/** "Saat ini" untuk aturan yang membaca saat, bukan tanggal lokal. */
export function appNow(): Date {
  return new Date();
}

/** `appToday()` sebagai YYYY-MM-DD. */
export function appTodayIso(): string {
  return jakartaTodayIso();
}
