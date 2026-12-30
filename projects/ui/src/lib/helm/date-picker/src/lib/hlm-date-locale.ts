import type { BrnDateAdapter } from '@spartan-ng/brain/date-time';

/** A date as the people of a `locale` write it, such as `14. Jan. 2027`. Years stay Gregorian. */
export function formatLocaleDate<T>(
  adapter: BrnDateAdapter<T>,
  locale: string,
  date: T,
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' },
): string {
  const day = new Date(adapter.getYear(date), adapter.getMonth(date), adapter.getDate(date));
  return new Intl.DateTimeFormat(locale, {
    calendar: 'gregory',
    numberingSystem: 'latn',
    ...options,
  }).format(day);
}

const NUMERIC: Intl.DateTimeFormatOptions = {
  calendar: 'gregory',
  numberingSystem: 'latn',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
};

/** The order in which a `locale` writes the numbers of a date, and what it puts between them. */
export function numericFormat(locale: string): { order: string[]; separator: string } {
  const parts = new Intl.DateTimeFormat(locale, NUMERIC).formatToParts(new Date(2027, 10, 22));
  const order = parts.filter((part) => part.type !== 'literal').map((part) => part.type as string);
  const between = parts.find((part) => part.type === 'literal')?.value ?? '';
  return { order, separator: /[./-]/.exec(between)?.[0] ?? '/' };
}

/** A date as the shown text of a picker, such as `Jan 14, 2027`. */
export function formatShownDate(date: unknown, locale = 'en-US'): string {
  if (!(date instanceof Date)) return `${date}`;
  return new Intl.DateTimeFormat(locale, {
    calendar: 'gregory',
    numberingSystem: 'latn',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/** A date as the text to edit, in numbers only, such as `01/14/2027` or `14.01.2027`. */
export function formatEditDate(date: unknown, locale = 'en-US'): string {
  if (!(date instanceof Date)) return `${date}`;
  const { order, separator } = numericFormat(locale);
  const numbers: Record<string, string> = {
    year: String(date.getFullYear()).padStart(4, '0'),
    month: String(date.getMonth() + 1).padStart(2, '0'),
    day: String(date.getDate()).padStart(2, '0'),
  };
  return order.map((type) => numbers[type]).join(separator);
}

/** The same day as a `Date`, whatever the date library of the app. */
export function toPlainDate<T>(adapter: BrnDateAdapter<T>, date: T): Date {
  return new Date(adapter.getYear(date), adapter.getMonth(date), adapter.getDate(date));
}

/** Several chosen days as the shown text. */
export function formatShownList(dates: unknown[], locale?: string): string {
  return dates.map((date) => formatShownDate(date, locale)).join(', ');
}

/** Several chosen days as the text to edit. */
export function formatEditList(dates: unknown[], locale?: string): string {
  return dates.map((date) => formatEditDate(date, locale)).join(', ');
}

/** A range as the shown text. */
export function formatShownDates(dates: unknown[], locale?: string): string {
  return dates.filter(Boolean).map((date) => formatShownDate(date, locale)).join(' - ');
}

/** A range as the text to edit. */
export function formatEditDates(dates: unknown[], locale?: string): string {
  return dates.filter(Boolean).map((date) => formatEditDate(date, locale)).join(' - ');
}
