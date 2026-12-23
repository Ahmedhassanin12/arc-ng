import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmDatePickerImports } from '@arc-ng/ui';

@Component({
  selector: 'app-date-picker-limits-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmDatePickerImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-date-picker
      [minDate]="first"
      [maxDate]="last"
      [defaultFocusedDate]="first"
      [date]="date()"
      (dateChange)="date.set($event ?? undefined)"
      [autoCloseOnSelect]="true"
    >
      <hlm-date-picker-trigger class="w-56">Choose a day in January</hlm-date-picker-trigger>
    </hlm-date-picker>
  `,
})
export class DatePickerLimitsExample {
  protected readonly date = signal<Date | undefined>(undefined);
  protected readonly first = new Date(2027, 0, 4);
  protected readonly last = new Date(2027, 0, 29);
}
