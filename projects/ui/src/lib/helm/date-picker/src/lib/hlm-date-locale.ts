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
