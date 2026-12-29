import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcSidebarNav, type SidebarNavGroup } from '@arc-ng/blocks';

@Component({
  selector: 'app-sidebar-nav-projects-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcSidebarNav],
  host: { class: 'flex h-120 w-full justify-center' },
  template: `
    <arc-sidebar-nav brandName="Paperplane" [collapsible]="false" [searchable]="true" [groups]="groups" [(activeId)]="page">
      <ng-template #summary>
        <div class="rounded-lg border border-border bg-background p-3">
          <p class="text-sm text-muted-foreground">Storage</p>
          <p class="mt-1 flex items-baseline gap-1.5">
            <span class="text-title font-semibold tabular-nums">34 GB</span>
            <span class="text-sm text-muted-foreground">of 50 GB</span>
          </p>
        </div>
      </ng-template>
    </arc-sidebar-nav>
  `,
})
export class SidebarNavProjectsExample {
  protected readonly page = signal<string | undefined>('tasks');
  protected readonly groups: readonly SidebarNavGroup[] = [
    {
      id: 'main',
      items: [
        { id: 'tasks', label: 'My tasks', icon: 'projects', badge: 3 },
        { id: 'inbox', label: 'Inbox', icon: 'inbox' },
      ],
    },
    {
      id: 'pinned',
      label: 'Projects',
      items: [
        { id: 'website', label: 'Website relaunch', color: 1 },
        { id: 'mobile', label: 'Mobile app', color: 2 },
        { id: 'campaign', label: 'Spring campaign', color: 4 },
      ],
    },
  ];
}
