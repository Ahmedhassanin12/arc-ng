import { ARABIC_MONTHS, ARABIC_STARTS, ARABIC_WORDS } from './words';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTH = new RegExp(`\\b(${MONTHS.map((name) => `${name}|${name.slice(0, 3)}`).join('|')}|Sept)\\b`, 'g');
const NUMBER = /\d[\d,.:]*\d|\d/g;
/** Between parts that can be translated one by one, such as the values of a chart. */
const BETWEEN = /(, | and |: | – | - |\. )/;

/** Codes and amounts such as INV-2041, $42K, 20% and +3. Without this, Arabic letters before them move the sign. */
const AMOUNT = /[A-Z]+-\d+|(?<![\w-])[+\u2212-]?[$€]?\d(?:[\d,.:]*\d)?[KM%]?/g;
const isolate = (text: string) => text.replace(AMOUNT, (amount) => (/^\d+$/.test(amount) ? amount : `\u2066${amount}\u2069`));

const words = new Map(
  ARABIC_WORDS.trim()
    .split('\n')
    .map((line) => line.split('|') as [string, string]),
);

const arabicMonth = (name: string) => ARABIC_MONTHS[MONTHS.findIndex((month) => month.startsWith(name.slice(0, 3)))];

/** Looks a text up by its pattern and puts its own numbers and months back. */
function lookUp(text: string): string | null {
  const exact = words.get(text);
  if (exact) return exact;
  const numbers: string[] = [];
  const months: string[] = [];
  const pattern = text
    .replace(MONTH, (name) => (months.push(arabicMonth(name)), '~'))
    // A clock time counts as one number.
    .replace(NUMBER, (number) => (numbers.push(number), '#'));
  const found = words.get(pattern);
  if (!found) return null;
  let nextNumber = 0;
  let nextMonth = 0;
  return found.replace(/#|~|\{(\d)\}/g, (sign, index: string | undefined) =>
    index ? numbers[+index - 1] : sign === '#' ? (numbers[nextNumber++] ?? '') : (months[nextMonth++] ?? ''),
  );
}

/** Also finds a name with a value after it, `Revenue $480`, and a day before a date, `Fri Dec 4 2026`. */
function lookUpPart(text: string): string | null {
  const found = lookUp(text);
  if (found) return found;
  const [, name, value] = text.match(/^([A-Z][A-Za-z ]*) (\$?[\d.,]+[%KM]?)$/) ?? [];
  if (name) return withRest(lookUp(name), ' ', value);
  const [, day, date] = text.match(/^((?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)[a-z]*),? (.+)$/) ?? [];
  return day ? withRest(lookUp(day), ' ', lookUp(date)) : null;
}

const withRest = (start: string | null, between: string, rest: string | null) => (start && rest ? start + between + rest : null);

/** Arabic for a sample text, or null when there is none and the text stays as it is. */
export function toArabic(source: string): string | null {
  const text = source.replace(/\s+/g, ' ').trim();
  const arabic = /[A-Za-z]/.test(text) ? translate(text) : null;
  return arabic && isolate(arabic);
}

function translate(text: string): string | null {
  const found = lookUpPart(text);
  if (found) return found;
  for (const [start, arabic] of Object.entries(ARABIC_STARTS)) {
    if (text.startsWith(start)) return arabic + (translate(text.slice(start.length)) ?? text.slice(start.length));
  }
  const parts = text.split(BETWEEN);
  if (parts.length < 3) return null;
  const result = parts.map((part, index) => {
    if (index % 2) return part === ', ' ? '، ' : part === ' and ' ? ' و' : part;
    // Numbers and codes such as INV-2041 stay as they are.
    return lookUpPart(part) ?? (/[a-z]/.test(part) ? null : part);
  });
  // Half a sentence in each language is worse than one that is not translated.
  return result.includes(null) ? null : result.join('');
}
