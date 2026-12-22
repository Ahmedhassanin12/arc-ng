import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { groupItems, itemPath, itemsOf } from '../site-data';
import { GUIDE_LINKS, type NavLink } from './nav-links';

interface SidebarGroup {
  readonly title: string;
  readonly links: readonly (NavLink & { readonly pro?: boolean })[];
}

const toGroups = (kind: 'component' | 'block'): readonly SidebarGroup[] =>
  groupItems(itemsOf(kind)).map((group) => ({
    title: group.category,
    links: group.items.map((item) => ({ label: item.title, path: itemPath(item), pro: item.tier === 'pro' })),
  }));

const SECTIONS: readonly { readonly title: string; readonly groups: readonly SidebarGroup[] }[] = [
  { title: 'Guides', groups: [{ title: '', links: GUIDE_LINKS }] },
  { title: 'Components', groups: toGroups('component') },
  { title: 'Blocks', groups: toGroups('block') },
];

/** Every guide, component and block, beside documentation pages on wide screens. */
@Component({
  selector: 'app-site-sidebar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive],
  host: { class: 'sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-56 shrink-0 overflow-y-auto py-8 [scrollbar-width:thin] lg:block' },
  template: `
    <nav aria-label="Documentation" class="grid gap-8 text-sm">
      @for (section of sections; track section.title) {
        <div class="grid gap-4">
          <h2 class="px-2 font-semibold">{{ section.title }}</h2>
          @for (group of section.groups; track group.title) {
            <div>
              @if (group.title) {
                <h3 class="px-2 pb-1 text-muted-foreground">{{ group.title }}</h3>
              }
              <ul>
                @for (link of group.links; track link.path) {
                  <li>
                    <a
                      [routerLink]="link.path"
                      routerLinkActive="bg-accent font-medium"
                      [routerLinkActiveOptions]="{ exact: true }"
                      ariaCurrentWhenActive="page"
                      class="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 outline-none transition-colors duration-(--duration-fast) hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                    >
                      {{ link.label }}
                      @if (link.pro) {
                        <span class="text-xs font-normal text-muted-foreground">Pro</span>
                      }
                    </a>
                  </li>
                }
              </ul>
            </div>
          }
        </div>
      }
    </nav>
  `,
})
export class SiteSidebar {
  protected readonly sections = SECTIONS;

  constructor() {
    const sidebar = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    // Scrolls only the sidebar, so the page itself stays where it is.
    afterNextRender(() => {
      const current = sidebar.querySelector<HTMLElement>('[aria-current=page]');
      if (current && current.offsetTop > sidebar.clientHeight / 2) sidebar.scrollTop = current.offsetTop - sidebar.clientHeight / 2;
    });
  }
}
