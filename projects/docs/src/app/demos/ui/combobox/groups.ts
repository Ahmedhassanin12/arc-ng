import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmComboboxImports } from '@arc-ng/ui';

@Component({
  selector: 'app-combobox-groups-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmComboboxImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-combobox class="w-60">
      <hlm-combobox-input aria-label="Time zone" placeholder="Search cities" />
      <hlm-combobox-content *hlmComboboxPortal>
        <hlm-combobox-empty>No city matches.</hlm-combobox-empty>
        <hlm-combobox-list aria-label="Cities">
          @for (group of groups; track group.label) {
            <hlm-combobox-group>
              <hlm-combobox-label>{{ group.label }}</hlm-combobox-label>
              @for (zone of group.zones; track zone) {
                <hlm-combobox-item [value]="zone">{{ zone }}</hlm-combobox-item>
              }
            </hlm-combobox-group>
          }
        </hlm-combobox-list>
      </hlm-combobox-content>
    </hlm-combobox>
  `,
})
export class ComboboxGroupsExample {
  protected readonly groups = [
    { label: 'Europe', zones: ['Amsterdam', 'Berlin', 'London'] },
    { label: 'Africa', zones: ['Cairo', 'Lagos', 'Nairobi'] },
    { label: 'Americas', zones: ['Bogotá', 'New York', 'Toronto'] },
  ];
}
