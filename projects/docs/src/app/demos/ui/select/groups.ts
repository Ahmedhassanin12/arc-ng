import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmSelectImports } from '@arc-ng/ui';

@Component({
  selector: 'app-select-groups-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmSelectImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-select [value]="region()" (valueChange)="region.set($event ?? null)">
      <hlm-select-trigger class="w-52" aria-label="Region">
        <hlm-select-value placeholder="Choose a region" />
      </hlm-select-trigger>
      <hlm-select-content *hlmSelectPortal>
        <hlm-select-group>
          <hlm-select-label>Europe</hlm-select-label>
          <hlm-select-item value="Frankfurt">Frankfurt</hlm-select-item>
          <hlm-select-item value="Dublin">Dublin</hlm-select-item>
        </hlm-select-group>
        <hlm-select-separator />
        <hlm-select-group>
          <hlm-select-label>Americas</hlm-select-label>
          <hlm-select-item value="Virginia">Virginia</hlm-select-item>
          <hlm-select-item value="São Paulo">São Paulo</hlm-select-item>
        </hlm-select-group>
      </hlm-select-content>
    </hlm-select>
  `,
})
export class SelectGroupsExample {
  protected readonly region = signal<string | null>('Frankfurt');
}
