import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmCheckboxImports, HlmFieldImports, HlmInputImports } from '@arc-ng/ui';

@Component({
  selector: 'app-field-group-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCheckboxImports, HlmFieldImports, HlmInputImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <fieldset hlmFieldSet class="w-full max-w-sm">
      <legend hlmFieldLegend>Billing address</legend>
      <p hlmFieldDescription>Printed on every invoice.</p>
      <hlm-field-group>
        <hlm-field>
          <label hlmFieldLabel>Street and number</label>
          <input hlmInput type="text" value="Lindenstraße 14" />
        </hlm-field>
        <div class="grid grid-cols-2 gap-4">
          <hlm-field>
            <label hlmFieldLabel>City</label>
            <input hlmInput type="text" value="Berlin" />
          </hlm-field>
          <hlm-field>
            <label hlmFieldLabel>Postal code</label>
            <input hlmInput type="text" value="10969" />
          </hlm-field>
        </div>
        <hlm-field orientation="horizontal">
          <hlm-checkbox [checked]="true" />
          <label hlmFieldLabel>Ship to this address too</label>
        </hlm-field>
      </hlm-field-group>
    </fieldset>
  `,
})
export class FieldGroupExample {}
