import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmDropdownMenuImports } from '@arc-ng/ui';

@Component({
  selector: 'app-dropdown-menu-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmDropdownMenuImports],
  template: `
    <button hlmBtn variant="outline" type="button" [hlmDropdownMenuTrigger]="menu">
      Invoice actions
    </button>
    <ng-template #menu>
      <hlm-dropdown-menu class="w-52">
        <hlm-dropdown-menu-group>
          <button hlmDropdownMenuItem type="button">
            Download PDF
            <hlm-dropdown-menu-shortcut>⌘D</hlm-dropdown-menu-shortcut>
          </button>
          <button hlmDropdownMenuItem type="button">Send reminder</button>
          <button hlmDropdownMenuItem type="button">Mark as paid</button>
        </hlm-dropdown-menu-group>
        <hlm-dropdown-menu-separator />
        <button hlmDropdownMenuItem variant="destructive" type="button">Void invoice</button>
      </hlm-dropdown-menu>
    </ng-template>
  `,
})
export class DropdownMenuDemo {}
