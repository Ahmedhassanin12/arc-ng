import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmSelectImports } from '@arc-ng/ui';

@Component({
  selector: 'app-select-default-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmSelectImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-select>
      <hlm-select-trigger class="w-52" aria-label="Region">
        <hlm-select-value placeholder="Choose a region" />
      </hlm-select-trigger>
      <hlm-select-content *hlmSelectPortal>
        <hlm-select-group>
          @for (region of regions; track region) {
            <hlm-select-item [value]="region">{{ region }}</hlm-select-item>
          }
        </hlm-select-group>
      </hlm-select-content>
    </hlm-select>
  `,
})
export class SelectDefaultExample {
  protected readonly regions = ['Frankfurt', 'Virginia', 'Singapore', 'São Paulo'];
}
