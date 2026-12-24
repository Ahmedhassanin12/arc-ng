import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoDateRangePicker, type DateRangeValue } from '../../demo-date-range-picker';

@Component({
  selector: 'app-date-range-picker-presets-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoDateRangePicker],
  host: { class: 'mx-auto block max-w-xl min-w-0' },
  template: `
    <app-demo-date-range-picker title="Reporting window" [(range)]="range" />
  `,
})
export class DateRangePickerPresetsExample {
  protected readonly range = signal<DateRangeValue>({ start: new Date(2026, 11, 15), end: new Date(2026, 11, 21) });
}
