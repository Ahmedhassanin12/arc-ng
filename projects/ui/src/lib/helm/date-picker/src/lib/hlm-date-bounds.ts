import type { BrnDateAdapter } from '@spartan-ng/brain/date-time';

/** Whether a typed date lies between the limits, which count as whole days, as in the calendar. */
export function isWithinBounds<T>(
  adapter: BrnDateAdapter<T>,
  date: T,
  min: T | undefined,
  max: T | undefined,
): boolean {
  if (min != null && adapter.isBefore(date, adapter.startOfDay(min))) return false;
  return !(max != null && adapter.isAfter(date, adapter.endOfDay(max)));
}
