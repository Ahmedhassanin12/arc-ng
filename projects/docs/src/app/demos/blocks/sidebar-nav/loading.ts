import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcSidebarNav } from '@arc-ng/blocks';

@Component({
  selector: 'app-sidebar-nav-loading-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcSidebarNav],
  host: { class: 'block min-w-0' },
  template: `
    <div class="flex h-120 flex-col overflow-hidden rounded-lg border border-border bg-background md:flex-row">
      <arc-sidebar-nav brandName="Northstar" [groups]="[]" [loading]="true" />
      <main class="flex-1 p-6 text-sm text-muted-foreground">Your page</main>
    </div>
  `,
})
export class SidebarNavLoadingExample {}
