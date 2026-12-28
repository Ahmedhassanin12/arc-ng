import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { HlmFieldImports, HlmInputImports } from '@arc-ng/ui';

@Component({
  selector: 'app-field-error-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmFieldImports, HlmInputImports, ReactiveFormsModule],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-field class="max-w-xs">
      <label hlmFieldLabel>Seats</label>
      <input hlmInput type="number" [formControl]="seats" />
      <hlm-field-error validator="required">Enter a number</hlm-field-error>
      <hlm-field-error validator="max">Your plan has 25 seats</hlm-field-error>
    </hlm-field>
  `,
})
export class FieldErrorExample {
  protected readonly seats = new FormControl(40, [Validators.required, Validators.max(25)]);

  constructor() {
    // Errors show once the field was used. This one shows its error at the start.
    this.seats.markAsTouched();
  }
}
