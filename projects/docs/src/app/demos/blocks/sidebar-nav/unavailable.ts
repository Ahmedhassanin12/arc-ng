import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcSidebarNav, type SidebarNavGroup } from '@arc-ng/blocks';

const GROUPS: readonly SidebarNavGroup[] = [
  {
    id: 'main',
    label: 'Workspace',
    items: [
      { id: 'overview', label: 'Overview', icon: 'dashboard' },
      { id: 'security', label: 'Audit log', icon: 'security', badge: 'Business', disabled: true },
      { id: 'settings', label: 'Settings', icon: 'settings' },
    ],
  },
];

@Component({
  selector: 'app-sidebar-nav-unavailable-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcSidebarNav],
  host: { class: 'block min-w-0' },
  template: `
    <div class="flex h-120 flex-col overflow-hidden rounded-lg border border-border bg-background md:flex-row">
      <arc-sidebar-nav brandName="Northstar" [groups]="groups" [(activeId)]="active" />
      <main class="flex-1 p-6 text-sm text-muted-foreground">Your page</main>
    </div>
  `,
})
export class SidebarNavUnavailableExample {
  protected readonly groups = GROUPS;
  protected readonly active = signal<string | undefined>('overview');
}
