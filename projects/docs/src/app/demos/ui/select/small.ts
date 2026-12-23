import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmSelectImports } from '@arc-ng/ui';

@Component({
  selector: 'app-select-small-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmSelectImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex items-center gap-2 text-sm">
      Rows per page
      <hlm-select value="25">
        <hlm-select-trigger size="sm" class="w-20" aria-label="Rows per page">
          <hlm-select-value />
        </hlm-select-trigger>
        <hlm-select-content *hlmSelectPortal>
          <hlm-select-group>
            <hlm-select-item value="10">10</hlm-select-item>
            <hlm-select-item value="25">25</hlm-select-item>
            <hlm-select-item value="50">50</hlm-select-item>
          </hlm-select-group>
        </hlm-select-content>
      </hlm-select>
    </div>
  `,
})
export class SelectSmallExample {}
