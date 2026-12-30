import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmInputGroupImports } from '@arc-ng/ui';

@Component({
  selector: 'app-input-group-text-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmInputGroupImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-xs gap-3">
      <hlm-input-group>
        <input hlmInputGroupInput type="text" inputmode="decimal" value="250.00" aria-label="Amount in US dollars" aria-describedby="input-group-currency" />
        <hlm-input-group-addon>$</hlm-input-group-addon>
        <hlm-input-group-addon align="inline-end" id="input-group-currency">USD</hlm-input-group-addon>
      </hlm-input-group>
      <hlm-input-group>
        <input hlmInputGroupInput type="text" value="northstar" aria-label="Web address" aria-describedby="input-group-scheme input-group-domain" />
        <hlm-input-group-addon id="input-group-scheme">https://</hlm-input-group-addon>
        <hlm-input-group-addon align="inline-end" id="input-group-domain">.example</hlm-input-group-addon>
      </hlm-input-group>
    </div>
  `,
})
export class InputGroupTextExample {}
