import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmSelectImports } from '@arc-ng/ui';

@Component({
  selector: 'app-select-disabled-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmSelectImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-select value="Frankfurt" disabled>
      <hlm-select-trigger class="w-52" aria-label="Region">
        <hlm-select-value />
      </hlm-select-trigger>
      <hlm-select-content *hlmSelectPortal>
        <hlm-select-item value="Frankfurt">Frankfurt</hlm-select-item>
      </hlm-select-content>
    </hlm-select>
  `,
})
export class SelectDisabledExample {}
