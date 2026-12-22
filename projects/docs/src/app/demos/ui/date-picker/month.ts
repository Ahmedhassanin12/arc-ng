import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmDatePickerImports } from '@arc-ng/ui';

@Component({
  selector: 'app-date-picker-month-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmDatePickerImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-month-year-picker [date]="month()" (dateChange)="month.set($event ?? undefined)" [autoCloseOnSelect]="true">
      <hlm-date-picker-trigger class="w-56">Choose a month</hlm-date-picker-trigger>
    </hlm-month-year-picker>
  `,
})
export class DatePickerMonthExample {
  protected readonly month = signal<Date | undefined>(undefined);
}
