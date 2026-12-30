import { computed, inject, Injectable, signal } from '@angular/core';
import {
  type BrnCalendarI18n,
  BrnCalendarI18nService,
  BrnCalendarI18nToken,
} from '@spartan-ng/brain/calendar';

/** The words of a calendar, and more of them when its language is known. */
export type HlmCalendarWords = BrnCalendarI18n & {
  labelDay?: (date: Date) => string;
  labelMonth?: string;
  labelYear?: string;
};

/** The words of a calendar in one language, from `Intl`. Numbers stay Latin, and years Gregorian. */
function localeWords(locale: string, fallbackFirstDay: number): Partial<HlmCalendarWords> {
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { calendar: 'gregory', numberingSystem: 'latn', ...options });
  const shortMonth = format({ month: 'short' });
  const header = format({ month: 'long', year: 'numeric' });
  const year = format({ year: 'numeric' });
  const fullDate = format({ dateStyle: 'full' });
  const longWeekday = format({ weekday: 'long' });
  const shortWeekday = format({ weekday: 'short' });
  const narrowWeekday = format({ weekday: 'narrow' });
  // 2 January 2000 was a Sunday.
  const weekday = (index: number) => new Date(2000, 0, 2 + index);
  const info = new Intl.Locale(locale) as unknown as {
    getWeekInfo?: () => { firstDay: number };
    weekInfo?: { firstDay: number };
  };
  const firstDay = (info.getWeekInfo?.() ?? info.weekInfo)?.firstDay;
  const start = firstDay === undefined ? fallbackFirstDay : firstDay % 7;

  // `Intl` has no "previous month", but it says "last month" and "next month" in every language.
  const relative = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  const field = new Intl.DisplayNames(locale, { type: 'dateTimeField' });
  const name = (unit: 'month' | 'year') => {
    const [first = '', ...rest] = field.of(unit) ?? unit;
    return first.toLocaleUpperCase(locale) + rest.join('');
  };

  return {
    labelMonth: name('month'),
    labelYear: name('year'),
    labelPrevious: () => relative.format(-1, 'month'),
    labelNext: () => relative.format(1, 'month'),
    labelPreviousYear: () => relative.format(-1, 'year'),
    labelNextYear: () => relative.format(1, 'year'),
    // The year grid turns 12 years at a time.
    labelPreviousYears: () => relative.format(-12, 'year'),
    labelNextYears: () => relative.format(12, 'year'),
    // A short name that is a whole word, as in Arabic, does not fit over a day.
    formatWeekdayName: (index) => {
      const name = shortWeekday.format(weekday(index));
      return name.length > 3 ? narrowWeekday.format(weekday(index)) : name;
    },
    labelWeekday: (index) => longWeekday.format(weekday(index)),
    labelDay: (date) => fullDate.format(date),
    months: () =>
      Array.from({ length: 12 }, (_, month) => shortMonth.format(new Date(2000, month))) as ReturnType<
        BrnCalendarI18n['months']
      >,
    formatMonth: (month) => shortMonth.format(new Date(2000, month)),
    formatYear: (value) => year.format(new Date(value, 0)),
    formatHeader: (month, value) => header.format(new Date(value, month)),
    firstDayOfWeek: () => start as ReturnType<BrnCalendarI18n['firstDayOfWeek']>,
  };
}

/** The words of one calendar: those of the app, or those of its `locale`. */
@Injectable()
export class HlmCalendarI18n {
  private readonly _app =
    inject<BrnCalendarI18nService>(BrnCalendarI18nToken, { optional: true, skipSelf: true }) ??
    inject(BrnCalendarI18nService);

  readonly locale = signal<string | undefined>(undefined);

  /** Names of the two arrows given to this calendar. They win over the words of the language. */
  readonly arrows = signal<{ previous?: string; next?: string }>({});

  readonly config = computed<HlmCalendarWords>(() => {
    const app = this._app.config();
    const locale = this.locale();
    const words: HlmCalendarWords = locale ? { ...app, ...localeWords(locale, app.firstDayOfWeek()) } : app;
    const { previous, next } = this.arrows();
    return {
      ...words,
      ...(previous ? { labelPrevious: () => previous } : {}),
      ...(next ? { labelNext: () => next } : {}),
    };
  });

  use(config: Partial<BrnCalendarI18n>): void {
    this._app.use(config);
  }
}

/** Lets a calendar have a language of its own. */
export const hlmCalendarI18nProvider = { provide: BrnCalendarI18nToken, useClass: HlmCalendarI18n };
