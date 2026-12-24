import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmCalendarImports } from '@arc-ng/ui';

@Component({
  selector: 'app-calendar-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCalendarImports],
  template: `
    <hlm-calendar
      class="rounded-lg shadow-panel border border-border bg-card"
      [date]="date()"
      (dateChange)="date.set($event)"
    />
  `,
})
export class CalendarDemo {
  protected readonly date = signal<Date | undefined>(new Date(2027, 0, 14));
}
