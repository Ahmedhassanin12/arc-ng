import { describe, expect, it } from 'vitest';
import { formatEditDate } from './helm/date-picker/src/lib/hlm-date-locale';
import { parseTypedDate } from './helm/date-picker/src/lib/hlm-parse-date';

const day = (month: number, date: number) => new Date(2027, month - 1, date);

describe('A typed date', () => {
  it('reads numbers in the order of the language', () => {
    expect(parseTypedDate('01/02/2027', 'en-US')).toEqual(day(1, 2));
    expect(parseTypedDate('01/02/2027', 'en-GB')).toEqual(day(2, 1));
    expect(parseTypedDate('14.01.2027', 'de')).toEqual(day(1, 14));
    expect(parseTypedDate('14/01/2027', 'ar-EG')).toEqual(day(1, 14));
    expect(parseTypedDate('١٤/٠١/٢٠٢٧', 'ar-EG')).toEqual(day(1, 14));
    expect(parseTypedDate('2027. 01. 14.', 'ko')).toEqual(day(1, 14));
    expect(parseTypedDate('31/12/2027', 'en-US')).toBeNull();
    expect(parseTypedDate('01/14/2027', 'en-GB')).toBeNull();
  });

  it('refuses two numbers that could both be the month, where the language writes the year first', () => {
    expect(parseTypedDate('01/02/2027', 'ja')).toBeNull();
    expect(parseTypedDate('01/14/2027', 'ja')).toEqual(day(1, 14));
  });

  it('reads a month name of the language or of English', () => {
    for (const [text, locale] of [
      ['14 January 2027', 'de'],
      ['14. Mai 2027', 'de'],
      ['14 März 2027', 'de'],
      ['14 de enero de 2027', 'es'],
      ['14 janv. 2027', 'fr'],
      ['14 يناير 2027', 'ar-EG'],
      ['14 marraskuuta 2027', 'fi'],
      ['January 14th, 2027', 'en-US'],
      ['14 Sept 2027', 'en-GB'],
      ['Thu Jan 14 2027', 'en-US'],
      ['2027年1月14日木曜日', 'ja'],
    ]) {
      expect(parseTypedDate(text, locale), text).not.toBeNull();
    }
    expect(parseTypedDate('14 marraskuu 2027', 'fi')).toEqual(day(11, 14));
  });

  it('never takes a word for a month because it starts like one', () => {
    for (const text of ['5 maybe 2027', '14 marcus 2027', '14 marraskuu 2027', 'Jan Feb 14 2027', '30 February 2027']) {
      expect(parseTypedDate(text, 'en-US'), text).toBeNull();
    }
  });

  it('reads back the text that the field shows for editing', () => {
    const locales = ['en-US', 'en-GB', 'de', 'fr', 'es', 'ar-EG', 'ar-SA', 'fa-IR', 'he', 'ja', 'zh-CN', 'ko', 'bg', 'lt'];
    for (const locale of locales) {
      for (let month = 1; month <= 12; month++) {
        const date = day(month, month);
        const text = formatEditDate(date, locale);
        // Where the year comes first, 2027/02/02 is read by the year-first rule, so it is never unclear.
        expect(parseTypedDate(text, locale), `${locale} ${text}`).toEqual(date);
        const later = day(month, 28);
        expect(parseTypedDate(formatEditDate(later, locale), locale), locale).toEqual(later);
      }
    }
  });

  it('reads back a date as each language writes it in words', () => {
    for (const locale of ['en-US', 'en-GB', 'de', 'fr', 'es', 'it', 'pt-BR', 'nl', 'pl', 'ru', 'tr', 'ar-EG', 'he', 'ja', 'zh-CN', 'ko', 'fi']) {
      for (let month = 1; month <= 12; month++) {
        for (const style of ['medium', 'long', 'full'] as const) {
          const date = day(month, 14);
          const text = new Intl.DateTimeFormat(locale, { calendar: 'gregory', numberingSystem: 'latn', dateStyle: style }).format(date);
          expect(parseTypedDate(text, locale), `${locale} ${text}`).toEqual(date);
        }
      }
    }
  });
});
