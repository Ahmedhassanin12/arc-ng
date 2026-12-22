import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmDropdownMenuImports } from '@arc-ng/ui';

@Component({
  selector: 'app-dropdown-menu-basic-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmDropdownMenuImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <button hlmBtn variant="outline" type="button" [hlmDropdownMenuTrigger]="menu">Open menu</button>
    <ng-template #menu>
      <hlm-dropdown-menu class="w-48">
        <hlm-dropdown-menu-label>My account</hlm-dropdown-menu-label>
        <button hlmDropdownMenuItem type="button">Profile</button>
        <button hlmDropdownMenuItem type="button">Billing</button>
        <button hlmDropdownMenuItem type="button">Settings</button>
        <hlm-dropdown-menu-separator />
        <button hlmDropdownMenuItem type="button" disabled>API access</button>
        <button hlmDropdownMenuItem type="button">Sign out</button>
      </hlm-dropdown-menu>
    </ng-template>
  `,
})
export class DropdownMenuBasicExample {}
