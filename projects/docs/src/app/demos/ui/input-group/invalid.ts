import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { HlmFieldImports, HlmInputGroupImports } from '@arc-ng/ui';

@Component({
  selector: 'app-input-group-invalid-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmFieldImports, HlmInputGroupImports, ReactiveFormsModule],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-field class="w-full max-w-xs">
      <label hlmFieldLabel for="input-group-invalid">Web address</label>
      <hlm-input-group>
        <input hlmInputGroupInput id="input-group-invalid" type="text" [formControl]="address" />
        <hlm-input-group-addon>https://</hlm-input-group-addon>
      </hlm-input-group>
      <hlm-field-error>Use letters, numbers and dashes, with no spaces</hlm-field-error>
    </hlm-field>
  `,
})
export class InputGroupInvalidExample {
  protected readonly address = new FormControl('north star', Validators.pattern(/^[a-z0-9-]+$/));

  constructor() {
    // Shows the error at once, as after the field was left.
    this.address.markAsTouched();
  }
}
