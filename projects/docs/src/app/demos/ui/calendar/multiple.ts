import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmCalendarImports } from '@arc-ng/ui';

@Component({
  selector: 'app-calendar-multiple-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCalendarImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-calendar-multi
      class="rounded-lg shadow-panel border border-border bg-card"
      [defaultFocusedDate]="january"
      [date]="dates()"
      (dateChange)="dates.set($event)"
    />
  `,
})
export class CalendarMultipleExample {
  protected readonly dates = signal<Date[] | undefined>([
    new Date(2027, 0, 5),
    new Date(2027, 0, 12),
    new Date(2027, 0, 19),
  ]);
  protected readonly january = new Date(2027, 0, 5);
}
