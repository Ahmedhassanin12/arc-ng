/** The day with these numbers, or `null` when there is no such day, such as 30 February. */
function dayOf(year: number, month: number, day: number): Date | null {
  const date = new Date(year, month - 1, day);
  const exists = date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  return exists ? date : null;
}

/**
 * Reads typed text as a date in local time, and returns `null` instead of guessing. It takes
 * `2027-01-14`, `01/14/2027` (month first), a month name such as `14 January 2027`, and ISO date-times.
 */
export function parseTypedDate(value: string): Date | null {
  const text = value.trim();

  // `new Date` reads this as midnight in UTC, which is the day before west of Greenwich.
  const yearFirst = /^(\d{4})([-/.])(\d{1,2})\2(\d{1,2})$/.exec(text);
  if (yearFirst) return dayOf(+yearFirst[1], +yearFirst[3], +yearFirst[4]);

  const monthFirst = /^(\d{1,2})([-/])(\d{1,2})\2(\d{4})$/.exec(text);
  if (monthFirst) return dayOf(+monthFirst[4], +monthFirst[1], +monthFirst[3]);

  const date = new Date(text);
  if (isNaN(date.getTime())) return null;

  const dateTime = /^(\d{4})-(\d{2})-(\d{2})T/.exec(text);
  if (dateTime) return dayOf(+dateTime[1], +dateTime[2], +dateTime[3]) && date;

  // With a month name, the day and the year must be written out, and must be the ones we got.
  const words = text.replace(/\(.*\)|(GMT|UTC)?[+-]\d{2}:?\d{2}|\d{1,2}:\d{2}(:\d{2})?/g, ' ');
  const days = words.match(/\b\d{1,2}\b/g);
  const year = /\b\d{4}\b/.exec(words);
  if (!/[a-z]{3}/i.test(words) || days?.length !== 1 || !year) return null;
  return date.getDate() === +days[0] && date.getFullYear() === +year[0] ? date : null;
}
