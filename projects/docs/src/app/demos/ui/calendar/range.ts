import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmCalendarImports } from '@arc-ng/ui';

@Component({
  selector: 'app-calendar-range-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCalendarImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-calendar-range
      class="rounded-lg shadow-panel border border-border bg-card"
      [startDate]="start()"
      (startDateChange)="start.set($event)"
      [endDate]="end()"
      (endDateChange)="end.set($event)"
    />
  `,
})
export class CalendarRangeExample {
  protected readonly start = signal<Date | undefined>(new Date(2027, 0, 11));
  protected readonly end = signal<Date | undefined>(new Date(2027, 0, 15));
}
