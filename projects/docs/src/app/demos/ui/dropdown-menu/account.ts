import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmAvatarImports, HlmDropdownMenuImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCreditCard, lucideLogOut, lucideSettings } from '@ng-icons/lucide';

@Component({
  selector: 'app-dropdown-menu-account-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmAvatarImports, HlmDropdownMenuImports, NgIcon],
  providers: [provideIcons({ lucideCreditCard, lucideLogOut, lucideSettings })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <button
      type="button"
      class="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      aria-label="Account of Maya Patel"
      align="end"
      [hlmDropdownMenuTrigger]="menu"
    >
      <hlm-avatar><span hlmAvatarFallback>MP</span></hlm-avatar>
    </button>
    <ng-template #menu>
      <hlm-dropdown-menu class="w-56">
        <div class="flex items-center gap-2 px-2 py-1.5 text-sm">
          <hlm-avatar><span hlmAvatarFallback>MP</span></hlm-avatar>
          <div class="min-w-0">
            <p class="truncate font-medium">Maya Patel</p>
            <p class="truncate text-muted-foreground">maya&#64;northstar.example</p>
          </div>
        </div>
        <hlm-dropdown-menu-separator />
        <button hlmDropdownMenuItem type="button">
          <ng-icon name="lucideSettings" aria-hidden="true" />
          Settings
        </button>
        <button hlmDropdownMenuItem type="button">
          <ng-icon name="lucideCreditCard" aria-hidden="true" />
          Billing
        </button>
        <hlm-dropdown-menu-separator />
        <button hlmDropdownMenuItem type="button">
          <ng-icon name="lucideLogOut" aria-hidden="true" />
          Sign out
        </button>
      </hlm-dropdown-menu>
    </ng-template>
  `,
})
export class DropdownMenuAccountExample {}
