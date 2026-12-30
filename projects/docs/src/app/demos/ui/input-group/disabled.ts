import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmInputGroupImports } from '@arc-ng/ui';

@Component({
  selector: 'app-input-group-disabled-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmInputGroupImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-input-group class="w-full max-w-xs" data-disabled="true">
      <input hlmInputGroupInput type="text" value="northstar" aria-label="Web address, set by your plan" disabled />
      <hlm-input-group-addon>https://</hlm-input-group-addon>
    </hlm-input-group>
  `,
})
export class InputGroupDisabledExample {}
