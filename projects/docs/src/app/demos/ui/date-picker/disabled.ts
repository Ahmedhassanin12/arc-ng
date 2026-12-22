import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmDatePickerImports } from '@arc-ng/ui';

@Component({
  selector: 'app-date-picker-disabled-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmDatePickerImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-date-picker disabled>
      <hlm-date-picker-trigger class="w-56">Starts after approval</hlm-date-picker-trigger>
    </hlm-date-picker>
  `,
})
export class DatePickerDisabledExample {}
