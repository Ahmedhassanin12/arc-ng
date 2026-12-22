import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmDatePickerImports } from '@arc-ng/ui';

@Component({
  selector: 'app-date-picker-range-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmDatePickerImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-date-range-picker [date]="period()" (dateChange)="period.set($event ?? undefined)" [autoCloseOnEndSelection]="true">
      <hlm-date-picker-trigger class="w-72">Choose a period</hlm-date-picker-trigger>
    </hlm-date-range-picker>
  `,
})
export class DatePickerRangeExample {
  protected readonly period = signal<[Date, Date] | undefined>([new Date(2027, 0, 11), new Date(2027, 0, 22)]);
}
