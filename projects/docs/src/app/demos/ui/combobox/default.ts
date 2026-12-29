import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmComboboxImports } from '@arc-ng/ui';

@Component({
  selector: 'app-combobox-default-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmComboboxImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-combobox class="w-60">
      <hlm-combobox-input aria-label="Region" placeholder="Search regions" showClear />
      <hlm-combobox-content *hlmComboboxPortal>
        <hlm-combobox-empty>No region matches.</hlm-combobox-empty>
        <hlm-combobox-list aria-label="Regions">
          @for (option of regions; track option) {
            <hlm-combobox-item [value]="option">{{ option }}</hlm-combobox-item>
          }
        </hlm-combobox-list>
      </hlm-combobox-content>
    </hlm-combobox>
  `,
})
export class ComboboxDefaultExample {
  protected readonly regions = ['Frankfurt', 'Virginia', 'Singapore', 'São Paulo', 'Sydney', 'Mumbai'];
}
