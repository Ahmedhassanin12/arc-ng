import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcSidebarNav, type SidebarNavGroup } from '@arc-ng/blocks';
import { HlmAvatarImports, HlmButtonImports, HlmDropdownMenuImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronsUpDown, lucideLogOut, lucideUserRound } from '@ng-icons/lucide';

const GROUPS: readonly SidebarNavGroup[] = [
  {
    id: 'main',
    items: [
      { id: 'overview', label: 'Overview', icon: 'dashboard' },
      { id: 'customers', label: 'Customers', icon: 'users' },
      { id: 'settings', label: 'Settings', icon: 'settings' },
    ],
  },
];

@Component({
  selector: 'app-sidebar-nav-account-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcSidebarNav, HlmAvatarImports, HlmButtonImports, HlmDropdownMenuImports, NgIcon],
  providers: [provideIcons({ lucideChevronsUpDown, lucideLogOut, lucideUserRound })],
  host: { class: 'block min-w-0' },
  template: `
    <div class="flex h-120 flex-col overflow-hidden rounded-lg border border-border bg-background md:flex-row">
      <arc-sidebar-nav brandName="Northstar" [groups]="groups" [(activeId)]="active">
        <ng-template #footer let-collapsed="collapsed">
          <button
            hlmBtn
            variant="ghost"
            type="button"
            class="h-11 w-full gap-2.5 px-1.5"
            aria-label="Account of Maya Patel"
            side="top"
            [hlmDropdownMenuTrigger]="menu"
          >
            <hlm-avatar size="sm"><span hlmAvatarFallback>MP</span></hlm-avatar>
            @if (!collapsed) {
              <span class="min-w-0 flex-1 truncate text-start">Maya Patel</span>
              <ng-icon name="lucideChevronsUpDown" class="icon-muted-foreground" aria-hidden="true" />
            }
          </button>
        </ng-template>
      </arc-sidebar-nav>
      <main class="flex-1 p-6 text-sm text-muted-foreground">Your page</main>
    </div>
    <ng-template #menu>
      <hlm-dropdown-menu class="w-56">
        <button hlmDropdownMenuItem type="button">
          <ng-icon name="lucideUserRound" aria-hidden="true" />
          Edit profile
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
export class SidebarNavAccountExample {
  protected readonly groups = GROUPS;
  protected readonly active = signal<string | undefined>('overview');
}
