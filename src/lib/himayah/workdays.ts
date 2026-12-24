/**
 * Hari kerja untuk tenggat pemeriksaan dan keputusan (14 hari kerja). Memakai kalender kantor, karena yang bekerja
 * satgas: libur Sabtu, Minggu, dan libur nasional.
 */

/** 0 = Minggu … 6 = Sabtu, seperti `Date.getDay()`. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface Holiday {
  date: string;
  name: string;
}

/**
 * Contoh libur nasional di sekitar data contoh. Daftar resminya diambil dari SKB tiga menteri; jangan menebak tanggal
 * libur keagamaan di kode.
 */
export const NATIONAL_HOLIDAYS: Holiday[] = [
  { date: "2026-12-25", name: "Hari Raya Natal" },
  { date: "2027-01-01", name: "Tahun Baru Masehi" },
];

export interface WorkCalendar {
  weeklyOff: Weekday[];
  holidays: Holiday[];
}

export const OFFICE_CALENDAR: WorkCalendar = { weeklyOff: [0, 6], holidays: NATIONAL_HOLIDAYS };

/** Tanggal WIB (YYYY-MM-DD) dari sebuah saat. */
function jakartaDate(ms: number): string {
  return new Date(ms + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function jakartaWeekday(ms: number): Weekday {
  return new Date(ms + 7 * 60 * 60 * 1000).getUTCDay() as Weekday;
}

export function isWorkday(ms: number, calendar: WorkCalendar): boolean {
  if (calendar.weeklyOff.includes(jakartaWeekday(ms))) return false;
  const date = jakartaDate(ms);
  return !calendar.holidays.some((holiday) => holiday.date === date);
}

/**
 * Batas `days` hari kerja sesudah `startIso`: hari mulai tidak dihitung, dan batasnya pukul 23.59 WIB pada hari kerja
 * terakhir.
 */
export function addWorkdays(startIso: string, days: number, calendar: WorkCalendar): string {
  const dayMs = 24 * 60 * 60 * 1000;
  let cursor = Date.parse(startIso);
  let counted = 0;
  while (counted < days) {
    cursor += dayMs;
    if (isWorkday(cursor, calendar)) counted += 1;
  }
  return new Date(`${jakartaDate(cursor)}T23:59:00+07:00`).toISOString();
}
