import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmFieldImports, HlmSwitchImports } from '@arc-ng/ui';

@Component({
  selector: 'app-field-side-by-side-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmFieldImports, HlmSwitchImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-field class="max-w-sm" orientation="horizontal">
      <hlm-field-content>
        <label hlmFieldLabel>Weekly report</label>
        <p hlmFieldDescription>Every Monday at 09:00.</p>
      </hlm-field-content>
      <hlm-switch [checked]="true" />
    </hlm-field>
  `,
})
export class FieldSideBySideExample {}
