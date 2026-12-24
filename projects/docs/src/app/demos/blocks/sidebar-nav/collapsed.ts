import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcSidebarNav, type SidebarNavGroup } from '@arc-ng/blocks';

const GROUPS: readonly SidebarNavGroup[] = [
  {
    id: 'work',
    label: 'Workspace',
    items: [
      { id: 'overview', label: 'Overview', icon: 'dashboard' },
      { id: 'reports', label: 'Reports', icon: 'analytics', children: [{ id: 'revenue', label: 'Revenue' }, { id: 'retention', label: 'Retention' }] },
      { id: 'customers', label: 'Customers', icon: 'users', badge: 16 },
    ],
  },
  {
    id: 'admin',
    label: 'Administration',
    items: [
      { id: 'billing', label: 'Billing', icon: 'billing' },
      { id: 'settings', label: 'Settings', icon: 'settings' },
    ],
  },
];

@Component({
  selector: 'app-sidebar-nav-collapsed-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcSidebarNav],
  host: { class: 'block min-w-0' },
  template: `
    <div class="flex h-120 flex-col overflow-hidden rounded-lg border border-border bg-background md:flex-row">
      <arc-sidebar-nav brandName="Northstar" [groups]="groups" [(activeId)]="active" [(collapsed)]="collapsed" />
      <main class="flex-1 p-6 text-sm text-muted-foreground">Your page</main>
    </div>
  `,
})
export class SidebarNavCollapsedExample {
  protected readonly groups = GROUPS;
  protected readonly active = signal<string | undefined>('overview');
  protected readonly collapsed = signal(true);
}
