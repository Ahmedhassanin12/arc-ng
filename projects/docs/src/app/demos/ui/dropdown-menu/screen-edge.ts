import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmDropdownMenuImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowUpDown } from '@ng-icons/lucide';

@Component({
  selector: 'app-dropdown-menu-screen-edge-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmDropdownMenuImports, NgIcon],
  providers: [provideIcons({ lucideArrowUpDown })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <button hlmBtn variant="outline" type="button" [hlmDropdownMenuTrigger]="menu">
      <ng-icon name="lucideArrowUpDown" aria-hidden="true" />
      Open, then scroll the page
    </button>
    <ng-template #menu>
      <hlm-dropdown-menu class="w-56">
        <hlm-dropdown-menu-label>Export as</hlm-dropdown-menu-label>
        @for (format of formats; track format) {
          <button hlmDropdownMenuItem type="button">{{ format }}</button>
        }
      </hlm-dropdown-menu>
    </ng-template>
  `,
})
export class DropdownMenuScreenEdgeExample {
  protected readonly formats = ['PDF', 'CSV', 'Excel', 'JSON', 'Plain text'];
}
