import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmDatePickerImports } from '@arc-ng/ui';

@Component({
  selector: 'app-date-picker-multiple-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmDatePickerImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-date-picker-multi class="w-72" [maxSelection]="3" [dateDisabled]="weekend">
      <hlm-date-multi-input aria-label="Days off" placeholder="14/01/2027, 15/01/2027" />
    </hlm-date-picker-multi>
  `,
})
export class DatePickerMultipleExample {
  protected readonly weekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;
}
