import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmSelectImports } from '@arc-ng/ui';

@Component({
  selector: 'app-select-disabled-items-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmSelectImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-select value="Starter">
      <hlm-select-trigger class="w-56" aria-label="Plan">
        <hlm-select-value />
      </hlm-select-trigger>
      <hlm-select-content *hlmSelectPortal>
        <hlm-select-group>
          <hlm-select-item value="Starter">Starter</hlm-select-item>
          <hlm-select-item value="Growth">Growth</hlm-select-item>
          <hlm-select-item value="Business" disabled>Business (contact us)</hlm-select-item>
        </hlm-select-group>
      </hlm-select-content>
    </hlm-select>
  `,
})
export class SelectDisabledItemsExample {}
