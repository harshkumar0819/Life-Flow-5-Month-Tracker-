export const PROGRAM_START_DATE = '2027-01-04'; // Monday, 4 January 2027
export const PROGRAM_END_DATE = '2027-05-15'; // Saturday, 15 May 2027
export const TOTAL_PROGRAM_DAYS = 132;
export const DAILY_STUDY_LIMIT_MINUTES = 330; // 5 hours 30 minutes

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Parse a YYYY-MM-DD string safely as a UTC midnight Date (avoids DST off-by-one bugs). */
export function parseISODate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

/** Format a UTC Date back to YYYY-MM-DD. */
export function toISODate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Return the user's current local calendar date as YYYY-MM-DD. */
export function getLocalTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Add calendar days to a YYYY-MM-DD string. */
export function addDays(dateStr: string, days: number): string {
  const dt = parseISODate(dateStr);
  dt.setUTCDate(dt.getUTCDate() + days);
  return toISODate(dt);
}

/** Difference in calendar days: (a - b). */
export function diffDays(dateA: string, dateB: string): number {
  const msPerDay = 86_400_000;
  return Math.round((parseISODate(dateA).getTime() - parseISODate(dateB).getTime()) / msPerDay);
}

/** Generate all 132 YYYY-MM-DD dates from 2027-01-04 to 2027-05-15 inclusive. */
export function getAllProgramDates(): string[] {
  const dates: string[] = [];
  for (let i = 0; i < TOTAL_PROGRAM_DAYS; i++) {
    dates.push(addDays(PROGRAM_START_DATE, i));
  }
  return dates;
}

export function isDateInProgram(dateStr: string): boolean {
  return dateStr >= PROGRAM_START_DATE && dateStr <= PROGRAM_END_DATE;
}

/** Convert a date within the program to its 1-based day number (1..132), or null if outside. */
export function getDayNumber(dateStr: string): number | null {
  if (!isDateInProgram(dateStr)) return null;
  return diffDays(dateStr, PROGRAM_START_DATE) + 1;
}

/** Clamp any YYYY-MM-DD date to the valid journal window. */
export function getDefaultJournalDate(todayISO: string = getLocalTodayISO()): string {
  if (isDateInProgram(todayISO)) return todayISO;
  if (todayISO < PROGRAM_START_DATE) return PROGRAM_START_DATE;
  return PROGRAM_END_DATE;
}

/** Return program month index (1..5) matching Jan..May 2027. */
export function getProgramMonthIndex(dateStr: string): number {
  const month = parseISODate(dateStr).getUTCMonth() + 1; // Jan=1 .. May=5
  return Math.min(5, Math.max(1, month));
}

/** Return 1-based program week number (1..19), starting Monday Jan 4, 2027. */
export function getProgramWeekNumber(dateStr: string): number {
  const dayNum = getDayNumber(dateStr) ?? 1;
  return Math.floor((dayNum - 1) / 7) + 1;
}

export function getWeekdayName(dateStr: string): string {
  return WEEKDAYS[parseISODate(dateStr).getUTCDay()];
}

export function getWeekdayShort(dateStr: string): string {
  return WEEKDAYS_SHORT[parseISODate(dateStr).getUTCDay()];
}

export function formatJournalDateHeading(dateStr: string): string {
  const dt = parseISODate(dateStr);
  const day = dt.getUTCDate();
  const month = MONTHS[dt.getUTCMonth()];
  const year = dt.getUTCFullYear();
  return `${day} ${month} ${year}`;
}

export function formatShortDate(dateStr: string): string {
  const dt = parseISODate(dateStr);
  return `${dt.getUTCDate()} ${MONTHS_SHORT[dt.getUTCMonth()]}`;
}

export function formatMonthYear(dateStr: string): string {
  const dt = parseISODate(dateStr);
  return `${MONTHS[dt.getUTCMonth()]} ${dt.getUTCFullYear()}`;
}

export function formatMinutes(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}
