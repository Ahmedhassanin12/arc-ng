import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmDatePickerImports } from '@arc-ng/ui';

@Component({
  selector: 'app-date-picker-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmDatePickerImports],
  template: `
    <hlm-date-picker
      [date]="due()"
      (dateChange)="due.set($event ?? undefined)"
      [autoCloseOnSelect]="true"
    >
      <hlm-date-picker-trigger class="w-56">Choose a due date</hlm-date-picker-trigger>
    </hlm-date-picker>
  `,
})
export class DatePickerDemo {
  protected readonly due = signal<Date | undefined>(undefined);
}
