import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmComboboxImports } from '@arc-ng/ui';

@Component({
  selector: 'app-combobox-multiple-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmComboboxImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-combobox-multiple class="w-72" [value]="chosen()" (valueChange)="chosen.set($event ?? [])">
      <hlm-combobox-chips>
        <ng-container *hlmComboboxValues="let values">
          @for (person of values; track person) {
            <hlm-combobox-chip [value]="person" [removeAriaLabel]="'Remove ' + person">
              {{ person }}
            </hlm-combobox-chip>
          }
        </ng-container>
        <input hlmComboboxChipInput aria-label="Reviewers" placeholder="Add a reviewer" />
      </hlm-combobox-chips>
      <hlm-combobox-content *hlmComboboxPortal>
        <hlm-combobox-empty>No person matches.</hlm-combobox-empty>
        <hlm-combobox-list aria-label="People">
          @for (person of people; track person) {
            <hlm-combobox-item [value]="person">{{ person }}</hlm-combobox-item>
          }
        </hlm-combobox-list>
      </hlm-combobox-content>
    </hlm-combobox-multiple>
  `,
})
export class ComboboxMultipleExample {
  protected readonly people = ['Amira Hassan', 'Ben Okafor', 'Carla Ruiz', 'Deniz Kaya', 'Emil Novak'];
  protected readonly chosen = signal<string[]>(['Amira Hassan']);
}
