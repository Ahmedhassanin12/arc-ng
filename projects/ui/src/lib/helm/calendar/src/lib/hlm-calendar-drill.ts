import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  output,
} from '@angular/core';
import type { BrnDateAdapter } from '@spartan-ng/brain/date-time';
import { HlmMonthYearCalendar } from './hlm-month-year-calendar';

/** The same day in another month, or the last day of that month when it has no such day. */
export function dayInMonth<T>(adapter: BrnDateAdapter<T>, month: T, day: number): T {
  const start = adapter.startOfMonth(month);
  return adapter.set(start, { day: Math.min(day, adapter.getDate(adapter.endOfMonth(start))) });
}

/**
 * The day to focus in a month that was chosen from the header: the one that was focused, or else
 * the first day of that month which can be chosen. `undefined` when none can.
 */
export function dayToFocus<T>(
  adapter: BrnDateAdapter<T>,
  calendar: { constrainDate(date: T): T; isDateDisabled(date: T): boolean },
  month: T,
  day: number,
): T | undefined {
  const target = calendar.constrainDate(dayInMonth(adapter, month, day));
  if (!calendar.isDateDisabled(target)) return target;
  const days = adapter.getDate(adapter.endOfMonth(month));
  for (let next = 1; next <= days; next++) {
    const date = dayInMonth(adapter, month, next);
    if (!calendar.isDateDisabled(date)) return date;
  }
  return undefined;
}

/** The years and months that the header of a calendar opens, over its days. */
@Component({
  selector: 'hlm-calendar-drill',
  imports: [HlmMonthYearCalendar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'absolute inset-0 block', '(keydown.escape)': '_cancel($event)' },
  template: `
    <hlm-month-year-calendar
      class="h-full bg-transparent p-0"
      [view]="view()"
      [date]="month()"
      [defaultFocusedDate]="month()"
      [min]="min()"
      [max]="max()"
      (dateChange)="picked.emit($event ?? month())"
    />
  `,
})
export class HlmCalendarDrill<T> {
  private readonly _element = inject<ElementRef<HTMLElement>>(ElementRef);

  /** The grid that shows first. */
  readonly view = input.required<'month' | 'year'>();
  /** A day of the month that the calendar shows. */
  readonly month = input.required<T>();
  readonly min = input<T>();
  readonly max = input<T>();

  /** A day of the chosen month. */
  readonly picked = output<T>();
  /** Escape was pressed. */
  readonly cancelled = output<void>();

  constructor() {
    afterNextRender(() =>
      this._element.nativeElement.querySelector<HTMLElement>('[role="gridcell"][tabindex="0"]')?.focus(),
    );
  }

  /** Escape goes back to the days, and must not close a popover around the calendar. */
  protected _cancel(event: Event) {
    event.preventDefault();
    event.stopPropagation();
    this.cancelled.emit();
  }
}
