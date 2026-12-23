import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmDropdownMenuImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronDown, lucideCopy, lucideDownload, lucidePencil, lucideTrash2 } from '@ng-icons/lucide';

@Component({
  selector: 'app-dropdown-menu-icons-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmDropdownMenuImports, NgIcon],
  providers: [provideIcons({ lucideChevronDown, lucideCopy, lucideDownload, lucidePencil, lucideTrash2 })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <button hlmBtn variant="outline" type="button" [hlmDropdownMenuTrigger]="menu">
      Invoice actions
      <ng-icon name="lucideChevronDown" aria-hidden="true" />
    </button>
    <ng-template #menu>
      <hlm-dropdown-menu class="w-52">
        <button hlmDropdownMenuItem type="button">
          <ng-icon name="lucidePencil" aria-hidden="true" />
          Edit
          <hlm-dropdown-menu-shortcut>⌘E</hlm-dropdown-menu-shortcut>
        </button>
        <button hlmDropdownMenuItem type="button">
          <ng-icon name="lucideCopy" aria-hidden="true" />
          Duplicate
          <hlm-dropdown-menu-shortcut>⌘D</hlm-dropdown-menu-shortcut>
        </button>
        <button hlmDropdownMenuItem type="button">
          <ng-icon name="lucideDownload" aria-hidden="true" />
          Download PDF
        </button>
        <hlm-dropdown-menu-separator />
        <button hlmDropdownMenuItem variant="destructive" type="button">
          <ng-icon name="lucideTrash2" aria-hidden="true" />
          Void invoice
          <hlm-dropdown-menu-shortcut>⌫</hlm-dropdown-menu-shortcut>
        </button>
      </hlm-dropdown-menu>
    </ng-template>
  `,
})
export class DropdownMenuIconsExample {}
