import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmDropdownMenuImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBan, lucideChevronDown, lucideCircleCheck, lucideDownload, lucideMail } from '@ng-icons/lucide';

@Component({
  selector: 'app-dropdown-menu-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmDropdownMenuImports, NgIcon],
  providers: [provideIcons({ lucideBan, lucideChevronDown, lucideCircleCheck, lucideDownload, lucideMail })],
  template: `
    <button hlmBtn variant="outline" type="button" [hlmDropdownMenuTrigger]="menu">
      Invoice actions
      <ng-icon name="lucideChevronDown" aria-hidden="true" />
    </button>
    <ng-template #menu>
      <hlm-dropdown-menu class="w-52">
        <hlm-dropdown-menu-group>
          <button hlmDropdownMenuItem type="button">
            <ng-icon name="lucideDownload" aria-hidden="true" />
            Download PDF
            <hlm-dropdown-menu-shortcut>⌘D</hlm-dropdown-menu-shortcut>
          </button>
          <button hlmDropdownMenuItem type="button">
            <ng-icon name="lucideMail" aria-hidden="true" />
            Send reminder
          </button>
          <button hlmDropdownMenuItem type="button">
            <ng-icon name="lucideCircleCheck" aria-hidden="true" />
            Mark as paid
          </button>
        </hlm-dropdown-menu-group>
        <hlm-dropdown-menu-separator />
        <button hlmDropdownMenuItem variant="destructive" type="button">
          <ng-icon name="lucideBan" aria-hidden="true" />
          Void invoice
        </button>
      </hlm-dropdown-menu>
    </ng-template>
  `,
})
export class DropdownMenuDemo {}
