import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { HlmButtonImports, HlmFieldImports, HlmInputOtpImports } from '@arc-ng/ui';

@Component({
  selector: 'app-input-otp-invalid-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmFieldImports, HlmInputOtpImports, ReactiveFormsModule],
  host: { class: 'flex w-full justify-center' },
  template: `
    <form class="grid w-full max-w-xs gap-4" novalidate (submit)="check($event)">
      <hlm-field>
        <label hlmFieldLabel>Code from your email</label>
        <hlm-input-otp [groupSize]="3" [formControl]="code" />
        <hlm-field-error>Enter all six digits</hlm-field-error>
      </hlm-field>
      <button hlmBtn type="submit" class="w-fit">Check code</button>
    </form>
  `,
})
export class InputOtpInvalidExample {
  protected readonly code = new FormControl('48', { nonNullable: true, validators: Validators.minLength(6) });

  constructor() {
    this.code.markAsTouched();
  }

  protected check(event: Event): void {
    event.preventDefault();
    this.code.markAsTouched();
  }
}
