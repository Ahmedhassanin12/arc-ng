import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { HlmDatePickerImports, HlmLabelImports } from '@arc-ng/ui';

@Component({
  selector: 'app-date-picker-typed-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmDatePickerImports, HlmLabelImports, ReactiveFormsModule],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-72 gap-1.5">
      <label hlmLabel for="due">Due date</label>
      <hlm-date-picker [formControl]="date">
        <hlm-date-picker-input inputId="due" placeholder="2027-01-14" />
      </hlm-date-picker>
      <p class="min-h-5 text-sm text-danger" role="alert">
        @if (date.touched && date.invalid) {
          Type a date as 2027-01-14 or 01/14/2027, or choose one.
        }
      </p>
    </div>
  `,
})
export class DatePickerTypedExample {
  protected readonly date = new FormControl<Date | null>(null, Validators.required);
}
