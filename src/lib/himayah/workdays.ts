/**
 * Hari kerja untuk tenggat juknis ("14 hari kerja", "7 hari kerja"). Juknis tidak menjelaskan hari
 * kerja siapa, padahal banyak pesantren libur Jumat, bukan Minggu. Karena itu libur pekanan diatur
 * per pesantren (profil pesantren), dan libur nasional diatur Ditjen dari SKB libur nasional dan
 * cuti bersama (rekomendasi tinjauan PRD).
 */

/** 0 = Minggu … 6 = Sabtu, seperti `Date.getDay()`. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export const WEEKDAY_LABEL: Record<Weekday, string> = {
  0: "Minggu",
  1: "Senin",
  2: "Selasa",
  3: "Rabu",
  4: "Kamis",
  5: "Jumat",
  6: "Sabtu",
};

export interface Holiday {
  date: string;
  name: string;
}

/**
 * Contoh libur nasional di sekitar data contoh. Daftar resminya ditetapkan Ditjen di menu Kalender
 * Hari Kerja dari SKB tiga menteri; jangan menebak tanggal libur keagamaan di kode.
 */
export const NATIONAL_HOLIDAYS: Holiday[] = [
  { date: "2026-12-25", name: "Hari Raya Natal" },
  { date: "2027-01-01", name: "Tahun Baru Masehi" },
];

export interface WorkCalendar {
  /** Hari libur pekanan pesantren, mis. [5] untuk libur Jumat */
  weeklyOff: Weekday[];
  holidays: Holiday[];
}

/** Kalender kantor Kemenag: libur Sabtu dan Minggu. */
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
 * Batas `days` hari kerja sesudah `startIso`: hari mulai tidak dihitung, dan batasnya pukul 23.59 WIB
 * pada hari kerja terakhir.
 */
export function addWorkdays(startIso: string, days: number, calendar: WorkCalendar): string {
  const dayMs = 24 * 60 * 60 * 1000;
  let cursor = Date.parse(startIso);
  let counted = 0;
  while (counted < days) {
    cursor += dayMs;
    if (isWorkday(cursor, calendar)) counted += 1;
  }
  const endOfDay = Date.parse(`${jakartaDate(cursor)}T23:59:00+07:00`);
  return new Date(endOfDay).toISOString();
}

/** Jumlah hari kerja di antara dua saat (tanpa hari mulai), untuk menulis "hari kerja ke-5 dari 14". */
export function countWorkdays(startIso: string, endIso: string, calendar: WorkCalendar): number {
  const dayMs = 24 * 60 * 60 * 1000;
  const end = Date.parse(endIso);
  let cursor = Date.parse(startIso);
  let counted = 0;
  while (cursor + dayMs <= end) {
    cursor += dayMs;
    if (isWorkday(cursor, calendar)) counted += 1;
  }
  return counted;
}

export function describeCalendar(calendar: WorkCalendar): string {
  const off = calendar.weeklyOff.map((day) => WEEKDAY_LABEL[day]).join(" dan ");
  return `Libur pekanan ${off}, ditambah ${calendar.holidays.length} libur nasional`;
}
