import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcSidebarNav, type SidebarNavGroup } from '@arc-ng/blocks';
import { provideIcons } from '@ng-icons/core';
import { lucideBlocks, lucideLayoutTemplate, lucideLifeBuoy, lucideToggleRight } from '@ng-icons/lucide';

const GROUPS: readonly SidebarNavGroup[] = [
  {
    id: 'library',
    label: 'Library',
    items: [
      { id: 'components', label: 'Components', icon: 'lucideToggleRight', link: '/components' },
      { id: 'blocks', label: 'Blocks', icon: 'lucideBlocks', link: '/blocks' },
      { id: 'templates', label: 'Templates', icon: 'lucideLayoutTemplate', link: '/templates' },
    ],
  },
  {
    id: 'support',
    label: 'Support',
    items: [{ id: 'help', label: 'Ask on GitHub', icon: 'lucideLifeBuoy', href: 'https://github.com/Ahmedhassanin12/arc-ng/issues' }],
  },
];

@Component({
  selector: 'app-sidebar-nav-links-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcSidebarNav],
  providers: [provideIcons({ lucideBlocks, lucideLayoutTemplate, lucideLifeBuoy, lucideToggleRight })],
  host: { class: 'block min-w-0' },
  template: `
    <div class="flex h-120 flex-col overflow-hidden rounded-lg border border-border bg-background md:flex-row">
      <arc-sidebar-nav brandName="Northstar" [groups]="groups" />
      <main class="flex-1 p-6 text-sm text-muted-foreground">Your page</main>
    </div>
  `,
})
export class SidebarNavLinksExample {
  protected readonly groups = GROUPS;
}
