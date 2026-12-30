import { numericFormat } from './hlm-date-locale';

/** The day with these numbers, or `null` when there is no such day, such as 30 February. */
function dayOf(year: number, month: number, day: number): Date | null {
  const date = new Date(year, month - 1, day);
  const exists = date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  return exists ? date : null;
}

/** Latin digits, and no invisible marks that set the writing direction. */
function plain(value: string): string {
  return value
    .normalize('NFKC')
    .replace(/[\u200e\u200f\u061c]/g, '')
    .replace(/[\u0660-\u0669]/g, (digit) => String(digit.charCodeAt(0) - 0x660))
    .replace(/[\u06f0-\u06f9]/g, (digit) => String(digit.charCodeAt(0) - 0x6f0))
    .trim();
}

/** The words of a text, without capitals or Latin accents. */
function wordsOf(text: string): string[] {
  const folded = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  return folded.match(/[\p{L}\p{M}]+/gu) ?? [];
}

interface Vocabulary {
  months: Map<string, number>;
  others: Set<string>;
  /** Words written onto the front of a month, as the Hebrew letter for "in". */
  prefixes: Set<string>;
}

const vocabularies = new Map<string, Vocabulary>();

/** The month names of a locale and of English, and the other words that a written date may hold. */
function vocabulary(locale: string): Vocabulary {
  const known = vocabularies.get(locale);
  if (known) return known;

  const prefixes = new Set<string>();
  const months = new Map<string, number>();
  const others = new Set(['of']);
  for (const language of [locale, 'en-US', 'en-GB']) {
    for (const width of ['long', 'short'] as const) {
      const options = { calendar: 'gregory', numberingSystem: 'latn' } as const;
      const alone = new Intl.DateTimeFormat(language, { ...options, month: width });
      const inDate = new Intl.DateTimeFormat(language, {
        ...options,
        weekday: width,
        day: 'numeric',
        month: width,
        year: 'numeric',
      });
      for (let month = 0; month < 12; month++) {
        const date = new Date(2027, month, 1 + month);
        const parts = inDate.formatToParts(date);
        const names = [alone.format(date), ...parts.filter((part) => part.type === 'month').map((part) => part.value)];
        for (const name of names) {
          // Some languages name months with numbers. Those are read as numbers.
          if (!/\d/.test(name)) months.set(wordsOf(name).join(' '), month + 1);
        }
        parts.forEach((part, index) => {
          if (part.type !== 'literal') return;
          const words = wordsOf(part.value);
          words.forEach((word) => others.add(word));
          const attached = parts[index + 1]?.type === 'month' && /\p{L}$/u.test(part.value);
          if (attached) prefixes.add(words[words.length - 1]);
        });
      }
      const weekday = new Intl.DateTimeFormat(language, { weekday: width });
      // 3 January 2027 is a Sunday.
      for (let index = 0; index < 7; index++) {
        wordsOf(weekday.format(new Date(2027, 0, 3 + index))).forEach((word) => others.add(word));
      }
    }
  }
  const built = { months, others, prefixes };
  vocabularies.set(locale, built);
  return built;
}

/** A date with its month written as a word, such as `14 January 2027` or `14 de enero de 2027`. */
function monthNamed(text: string, locale: string): Date | null {
  const rest = text
    .replace(/\(.*\)|(GMT|UTC)([+-]\d{2}:?\d{2})?|\d{1,2}:\d{2}(:\d{2})?/g, ' ')
    .replace(/(\d)(st|nd|rd|th|er|º)(?!\p{L})/giu, '$1');
  const numbers: string[] = rest.match(/\d+/g) ?? [];
  const year = numbers.find((number) => number.length === 4);
  const day = numbers.find((number) => number.length <= 2);
  if (numbers.length !== 2 || !year || !day) return null;

  const { months, others, prefixes } = vocabulary(locale);
  const named = (word: string) =>
    months.get(word) ??
    [...prefixes].map((prefix) => (word.startsWith(prefix) ? months.get(word.slice(prefix.length)) : undefined)).find(Boolean);
  const words = wordsOf(rest);
  const found: number[] = [];
  for (let index = 0; index < words.length; index++) {
    const pair = months.get(`${words[index]} ${words[index + 1]}`);
    const month = pair ?? named(words[index]);
    if (month) found.push(month);
    else if (!others.has(words[index])) return null;
    if (pair) index++;
  }
  return found.length === 1 ? dayOf(+year, found[0], +day) : null;
}

/**
 * Reads typed text as a date in local time, and returns `null` instead of guessing. It takes
 * `2027-01-14`, numbers in the order of the `locale` (`01/14/2027` in `en-US`, `14.01.2027` in `de`),
 * a month name in that language or in English, and ISO date-times.
 */
export function parseTypedDate(value: string, locale = 'en-US'): Date | null {
  const text = plain(value);

  // `new Date` reads this as midnight in UTC, which is the day before west of Greenwich.
  const yearFirst = /^(\d{4})\s*([-/.])\s*(\d{1,2})\s*\2\s*(\d{1,2})\s*\.?$/.exec(text);
  if (yearFirst) return dayOf(+yearFirst[1], +yearFirst[3], +yearFirst[4]);

  const yearLast = /^(\d{1,2})\s*([-/.])\s*(\d{1,2})\s*\2\s*(\d{4})\s*\.?$/.exec(text);
  if (yearLast) {
    const [first, second, year] = [+yearLast[1], +yearLast[3], +yearLast[4]];
    const start = numericFormat(locale).order[0];
    if (start === 'day') return dayOf(year, second, first);
    if (start === 'month') return dayOf(year, first, second);
    // A language that writes the year first does not say which of these two is the month.
    if (first !== second && first <= 12 && second <= 12) return null;
    return first > 12 ? dayOf(year, second, first) : dayOf(year, first, second);
  }

  const dateTime = /^(\d{4})-(\d{2})-(\d{2})T/.exec(text);
  if (dateTime) {
    const date = new Date(text);
    return isNaN(date.getTime()) || !dayOf(+dateTime[1], +dateTime[2], +dateTime[3]) ? null : date;
  }

  // Chinese, Japanese and Korean mark each number with its unit.
  const marked = /^(\d{4})\s*[年년]\s*(\d{1,2})\s*[月월]\s*(\d{1,2})\s*[日일]?(.*)$/u.exec(text);
  if (marked) {
    const { others } = vocabulary(locale);
    return wordsOf(marked[4]).every((word) => others.has(word)) ? dayOf(+marked[1], +marked[2], +marked[3]) : null;
  }

  return monthNamed(text, locale);
}
