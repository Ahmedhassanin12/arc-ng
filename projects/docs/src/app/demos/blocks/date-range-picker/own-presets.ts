import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoDateRangePicker, type DateRangePreset, type DateRangeValue } from '../../demo-date-range-picker';

@Component({
  selector: 'app-date-range-picker-own-presets-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoDateRangePicker],
  host: { class: 'mx-auto block max-w-xl min-w-0' },
  template: `
    <app-demo-date-range-picker title="Fiscal period" [presets]="presets" [(range)]="range" />
  `,
})
export class DateRangePickerOwnPresetsExample {
  protected readonly presets: readonly DateRangePreset[] = [
    { id: 'half', label: 'Second half', resolve: (today) => ({ start: new Date(today.getFullYear(), 6, 1), end: new Date(today.getFullYear(), 11, 31) }) },
    { id: 'quarter', label: 'Fourth quarter', resolve: (today) => ({ start: new Date(today.getFullYear(), 9, 1), end: new Date(today.getFullYear(), 11, 31) }) },
  ];
  protected readonly range = signal<DateRangeValue>({ start: new Date(2026, 9, 1), end: new Date(2026, 11, 31) });
}
