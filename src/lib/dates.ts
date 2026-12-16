import { addDays as addCalendarDays, endOfMonth, format, isValid, parseISO, startOfMonth } from 'date-fns';
import { id } from 'date-fns/locale/id';

const WIB_DATE_PARTS_FORMATTER = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Jakarta',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const WIB_DATE_TIME_PARTS_FORMATTER = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Jakarta',
  year: 'numeric',
  month: 'short',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export function todayWib(): string {
  const dateParts = WIB_DATE_PARTS_FORMATTER.formatToParts(new Date());
  const year = getDateTimePart(dateParts, 'year');
  const month = getDateTimePart(dateParts, 'month');
  const day = getDateTimePart(dateParts, 'day');

  return `${year}-${month}-${day}`;
}

export function formatDate(d: string): string {
  return format(parseCalendarDate(d), 'dd MMM yyyy', { locale: id });
}

export function formatDayName(d: string): string {
  return format(parseCalendarDate(d), 'EEEE', { locale: id });
}

export function formatTime(t: string): string {
  return t.slice(0, 5);
}

export function formatDateTime(iso: string): string {
  const parts = WIB_DATE_TIME_PARTS_FORMATTER.formatToParts(new Date(iso));
  const day = getDateTimePart(parts, 'day');
  const month = getDateTimePart(parts, 'month');
  const year = getDateTimePart(parts, 'year');
  const hour = getDateTimePart(parts, 'hour');
  const minute = getDateTimePart(parts, 'minute');

  return `${day} ${month} ${year}, ${hour}:${minute}`;
}

export function monthRange(d: string): { from: string; to: string } {
  const date = parseCalendarDate(d);

  return {
    from: format(startOfMonth(date), 'yyyy-MM-dd'),
    to: format(endOfMonth(date), 'yyyy-MM-dd'),
  };
}

export function addDays(d: string, n: number): string {
  return format(addCalendarDays(parseCalendarDate(d), n), 'yyyy-MM-dd');
}

export function parseIsoDate(d: string): { year: number; month: number; day: number } | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return null;

  const date = parseISO(d);
  if (!isValid(date) || format(date, 'yyyy-MM-dd') !== d) return null;

  return {
    year: Number(d.slice(0, 4)),
    month: Number(d.slice(5, 7)),
    day: Number(d.slice(8, 10)),
  };
}

export function isBeforeToday(d: string): boolean {
  return d < todayWib();
}

function parseCalendarDate(d: string): Date {
  if (parseIsoDate(d) === null) throw new RangeError(`Invalid ISO date: ${d}`);

  return parseISO(d);
}

function getDateTimePart(parts: Intl.DateTimeFormatPart[], type: string): string {
  const value = parts.find((part) => part.type === type)?.value;
  if (value === undefined) throw new RangeError(`Missing date-time part: ${type}`);

  return value;
}
