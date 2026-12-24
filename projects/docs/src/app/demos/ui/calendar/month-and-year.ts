import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmCalendarImports } from '@arc-ng/ui';

@Component({
  selector: 'app-calendar-month-and-year-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCalendarImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-calendar
      class="rounded-lg shadow-panel border border-border bg-card"
      captionLayout="dropdown"
      [min]="min"
      [max]="max"
      [date]="date()"
      (dateChange)="date.set($event)"
    />
  `,
})
export class CalendarMonthAndYearExample {
  protected readonly date = signal<Date | undefined>(new Date(1994, 4, 20));
  protected readonly min = new Date(1940, 0, 1);
  protected readonly max = new Date(2026, 11, 31);
}
