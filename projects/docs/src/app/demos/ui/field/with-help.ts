import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmFieldImports, HlmInputImports } from '@arc-ng/ui';

@Component({
  selector: 'app-field-with-help-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmFieldImports, HlmInputImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-field class="max-w-xs">
      <label hlmFieldLabel>Workspace address</label>
      <input hlmInput type="text" value="northstar" />
      <p hlmFieldDescription>Lowercase letters and hyphens.</p>
    </hlm-field>
  `,
})
export class FieldWithHelpExample {}
