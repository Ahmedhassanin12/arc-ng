import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmFieldImports, HlmInputImports } from '@arc-ng/ui';

@Component({
  selector: 'app-field-required-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmFieldImports, HlmInputImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-field-group class="max-w-xs">
      <hlm-field>
        <label hlmFieldLabel>Company name <span class="font-normal text-muted-foreground">(required)</span></label>
        <input hlmInput type="text" autocomplete="organization" required />
      </hlm-field>
      <hlm-field>
        <label hlmFieldLabel>Website <span class="font-normal text-muted-foreground">(optional)</span></label>
        <input hlmInput type="url" autocomplete="url" />
      </hlm-field>
    </hlm-field-group>
  `,
})
export class FieldRequiredExample {}
