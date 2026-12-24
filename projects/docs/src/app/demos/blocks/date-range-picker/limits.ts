import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoDateRangePicker, type DateRangeValue } from '../../demo-date-range-picker';

@Component({
  selector: 'app-date-range-picker-limits-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoDateRangePicker],
  host: { class: 'mx-auto block max-w-xl min-w-0' },
  template: `
    <app-demo-date-range-picker title="Export events" description="We keep events for 14 days." [presets]="[]" [minDate]="first" [maxDate]="last" [(range)]="range" />
  `,
})
export class DateRangePickerLimitsExample {
  protected readonly first = new Date(2026, 11, 8);
  protected readonly last = new Date(2026, 11, 21);
  protected readonly range = signal<DateRangeValue>({ start: null, end: null });
}
