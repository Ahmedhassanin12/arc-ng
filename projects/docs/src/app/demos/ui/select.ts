import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmSelectImports } from '@arc-ng/ui';

@Component({
  selector: 'app-select-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmSelectImports],
  template: `
    <hlm-select [value]="region()" (valueChange)="region.set($event ?? null)">
      <hlm-select-trigger class="w-56" aria-label="Region">
        <hlm-select-value placeholder="Choose a region" />
      </hlm-select-trigger>
      <hlm-select-content *hlmSelectPortal>
        <hlm-select-group>
          <hlm-select-label>Region</hlm-select-label>
          @for (option of regions; track option) {
            <hlm-select-item [value]="option">{{ option }}</hlm-select-item>
          }
        </hlm-select-group>
      </hlm-select-content>
    </hlm-select>
  `,
})
export class SelectDemo {
  protected readonly regions = ['Frankfurt', 'Virginia', 'Singapore', 'São Paulo'];
  protected readonly region = signal<string | null>('Frankfurt');
}
