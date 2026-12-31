import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcNumberInput, HlmFieldImports } from '@arc-ng/ui';

@Component({
  selector: 'app-number-input-disabled-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcNumberInput, HlmFieldImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-field class="w-full max-w-48">
      <label hlmFieldLabel>Seats</label>
      <arc-number-input [value]="5" disabled />
      <p hlmFieldDescription>Only an owner can change this.</p>
    </hlm-field>
  `,
})
export class NumberInputDisabledExample {}
