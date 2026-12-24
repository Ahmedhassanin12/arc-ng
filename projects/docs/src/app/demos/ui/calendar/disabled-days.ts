import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmCalendarImports } from '@arc-ng/ui';

@Component({
  selector: 'app-calendar-disabled-days-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCalendarImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-calendar
      class="rounded-lg shadow-panel border border-border bg-card"
      [weekStartsOn]="1"
      [dateDisabled]="isWeekend"
      [date]="date()"
      (dateChange)="date.set($event)"
    />
  `,
})
export class CalendarDisabledDaysExample {
  protected readonly date = signal<Date | undefined>(new Date(2027, 0, 14));
  protected readonly isWeekend = (date: Date): boolean => date.getDay() === 0 || date.getDay() === 6;
}
