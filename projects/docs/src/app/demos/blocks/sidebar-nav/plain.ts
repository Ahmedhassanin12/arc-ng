import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcSidebarNav, type SidebarNavGroup } from '@arc-ng/blocks';

const GROUPS: readonly SidebarNavGroup[] = [
  {
    id: 'main',
    items: [
      { id: 'inbox', label: 'Inbox', icon: 'inbox', badge: 4 },
      { id: 'projects', label: 'Projects', icon: 'projects' },
      { id: 'docs', label: 'Handbook', icon: 'docs' },
    ],
  },
];

@Component({
  selector: 'app-sidebar-nav-plain-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcSidebarNav],
  host: { class: 'block min-w-0' },
  template: `
    <div class="flex h-120 flex-col overflow-hidden rounded-lg border border-border bg-background md:flex-row">
      <arc-sidebar-nav brandName="Northstar" [groups]="groups" [collapsible]="false" [(activeId)]="active" />
      <main class="flex-1 p-6 text-sm text-muted-foreground">Your page</main>
    </div>
  `,
})
export class SidebarNavPlainExample {
  protected readonly groups = GROUPS;
  protected readonly active = signal<string | undefined>('inbox');
}
