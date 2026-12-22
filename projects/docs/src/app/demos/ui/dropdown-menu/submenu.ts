import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmDropdownMenuImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArchive, lucideFolderInput, lucideShare2 } from '@ng-icons/lucide';

@Component({
  selector: 'app-dropdown-menu-submenu-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmDropdownMenuImports, NgIcon],
  providers: [provideIcons({ lucideArchive, lucideFolderInput, lucideShare2 })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <button hlmBtn variant="outline" type="button" [hlmDropdownMenuTrigger]="menu">Project</button>
    <ng-template #menu>
      <hlm-dropdown-menu class="w-48">
        <button hlmDropdownMenuItem type="button">
          <ng-icon name="lucideShare2" aria-hidden="true" />
          Share
        </button>
        <button hlmDropdownMenuItem type="button" side="right" [hlmDropdownMenuSubTrigger]="folders">
          <ng-icon name="lucideFolderInput" aria-hidden="true" />
          Move to
          <hlm-dropdown-menu-item-sub-indicator />
        </button>
        <button hlmDropdownMenuItem type="button">
          <ng-icon name="lucideArchive" aria-hidden="true" />
          Archive
        </button>
      </hlm-dropdown-menu>
    </ng-template>
    <ng-template #folders>
      <hlm-dropdown-menu-sub class="w-40">
        <button hlmDropdownMenuItem type="button">Marketing</button>
        <button hlmDropdownMenuItem type="button">Product</button>
        <button hlmDropdownMenuItem type="button">Finance</button>
      </hlm-dropdown-menu-sub>
    </ng-template>
  `,
})
export class DropdownMenuSubmenuExample {}
