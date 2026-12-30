import type { BrnCalendarI18n } from '@spartan-ng/brain/calendar';
import type { BrnDateAdapter } from '@spartan-ng/brain/date-time';
import type { HlmCalendarWords } from './hlm-calendar-i18n';

/** The full name of a day, such as `Thursday, 14 January 2027`, in the words of the calendar. */
export function dayLabel<T>(adapter: BrnDateAdapter<T>, config: HlmCalendarWords, date: T): string {
  // A calendar with a `locale` knows the order in which its language says a date.
  if (config.labelDay) {
    return config.labelDay(new Date(adapter.getYear(date), adapter.getMonth(date), adapter.getDate(date)));
  }
  const month = config.formatHeader(adapter.getMonth(date), adapter.getYear(date));
  return `${config.labelWeekday(adapter.getDay(date))}, ${adapter.getDate(date)} ${month}`;
}

/** The years of the year menu. They end at the limits of the calendar, when it has them. */
export function yearOptions<T>(
  adapter: BrnDateAdapter<T>,
  config: BrnCalendarI18n,
  min: T | undefined,
  max: T | undefined,
): number[] {
  const now = adapter.getYear(adapter.now());
  const first = min == null ? undefined : adapter.getYear(min);
  const last = max == null ? undefined : adapter.getYear(max);
  // A limit far from today must not leave the menu empty.
  return config.years(
    first ?? Math.min(now - 100, (last ?? now) - 10),
    last ?? Math.max(now + 10, (first ?? now) + 10),
  );
}
