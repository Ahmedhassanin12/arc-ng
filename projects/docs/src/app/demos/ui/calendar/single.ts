import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmCalendarImports } from '@arc-ng/ui';

@Component({
  selector: 'app-calendar-single-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCalendarImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-calendar class="rounded-lg shadow-panel border border-border bg-card" [date]="date()" (dateChange)="date.set($event)" />
  `,
})
export class CalendarSingleExample {
  protected readonly date = signal<Date | undefined>(new Date(2027, 0, 14));
}
