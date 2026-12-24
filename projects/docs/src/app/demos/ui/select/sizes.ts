import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmSelectImports } from '@arc-ng/ui';

@Component({
  selector: 'app-select-sizes-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmSelectImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex flex-wrap items-center justify-center gap-3">
      @for (size of sizes; track size) {
        <hlm-select value="Frankfurt">
          <hlm-select-trigger class="w-44" [size]="size" [aria-label]="'Region, ' + size"><hlm-select-value /></hlm-select-trigger>
          <hlm-select-content *hlmSelectPortal>
            <hlm-select-group>
              @for (region of regions; track region) {
                <hlm-select-item [value]="region">{{ region }}</hlm-select-item>
              }
            </hlm-select-group>
          </hlm-select-content>
        </hlm-select>
      }
    </div>
  `,
})
export class SelectSizesExample {
  protected readonly sizes = ['default', 'sm'] as const;
  protected readonly regions = ['Frankfurt', 'Virginia', 'Singapore', 'São Paulo'];
}
