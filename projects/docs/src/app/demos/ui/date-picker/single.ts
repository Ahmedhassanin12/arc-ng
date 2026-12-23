import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmDatePickerImports } from '@arc-ng/ui';

@Component({
  selector: 'app-date-picker-single-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmDatePickerImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-date-picker [date]="due()" (dateChange)="due.set($event ?? undefined)" [autoCloseOnSelect]="true">
      <hlm-date-picker-trigger class="w-56">Choose a due date</hlm-date-picker-trigger>
    </hlm-date-picker>
  `,
})
export class DatePickerSingleExample {
  protected readonly due = signal<Date | undefined>(new Date(2027, 0, 14));
}
