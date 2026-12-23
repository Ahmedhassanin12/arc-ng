import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmButtonImports, HlmDropdownMenuImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowUpDown } from '@ng-icons/lucide';

@Component({
  selector: 'app-dropdown-menu-radio-group-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmDropdownMenuImports, NgIcon],
  providers: [provideIcons({ lucideArrowUpDown })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <button hlmBtn variant="outline" type="button" class="w-44 justify-start" [hlmDropdownMenuTrigger]="menu">
      <ng-icon name="lucideArrowUpDown" aria-hidden="true" />
      {{ order() }}
    </button>
    <ng-template #menu>
      <hlm-dropdown-menu class="w-44">
        <hlm-dropdown-menu-group>
          @for (option of orders; track option) {
            <button hlmDropdownMenuRadio type="button" [checked]="option === order()" [keepOpen]="false" (triggered)="order.set(option)">
              {{ option }}
              <hlm-dropdown-menu-radio-indicator />
            </button>
          }
        </hlm-dropdown-menu-group>
      </hlm-dropdown-menu>
    </ng-template>
  `,
})
export class DropdownMenuRadioGroupExample {
  protected readonly orders = ['Newest first', 'Oldest first', 'Highest amount'];
  protected readonly order = signal('Newest first');
}
