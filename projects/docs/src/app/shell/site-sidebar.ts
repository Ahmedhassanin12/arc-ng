import { ChangeDetectionStrategy, Component, ElementRef, Injector, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { HlmInputGroupImports } from '@arc-ng/ui/input-group';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideSearch } from '@ng-icons/lucide';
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

interface SidebarSection {
  readonly title: string;
  readonly path?: string;
  readonly count?: number;
  readonly groups: readonly SidebarGroup[];
}

const SECTIONS: readonly SidebarSection[] = [
  { title: 'Guides', groups: [{ title: '', links: GUIDE_LINKS }] },
  { title: 'Components', path: '/components', count: itemsOf('component').length, groups: toGroups('component') },
  { title: 'Blocks', path: '/blocks', count: itemsOf('block').length, groups: toGroups('block') },
];

/** Search and links for every guide, component and block. The parent sets its place and size. */
@Component({
  selector: 'app-site-sidebar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmInputGroupImports, NgIcon, RouterLink, RouterLinkActive],
  providers: [provideIcons({ lucideSearch })],
  host: { class: 'flex-col' },
  template: `
    <div class="border-b border-border p-3">
      <hlm-input-group>
        <input
          hlmInputGroupInput
          type="search"
          placeholder="Search library"
          aria-label="Search the library"
          autocomplete="off"
          [value]="query()"
          (input)="onQuery($event)"
          (keydown.enter)="openFirst()"
          (keydown.escape)="query.set('')"
        />
        <hlm-input-group-addon><ng-icon name="lucideSearch" aria-hidden="true" /></hlm-input-group-addon>
      </hlm-input-group>
    </div>

    <nav
      #list
      aria-label="Documentation"
      class="relative min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 text-sm [scrollbar-color:var(--border)_transparent] [scrollbar-width:thin]"
    >
      @for (section of sections(); track section.title) {
        <div class="grid gap-3 not-first:mt-4 not-first:border-t border-border not-first:pt-4">
          <h2 class="font-semibold">
            @if (section.path) {
              <a
                [routerLink]="section.path"
                routerLinkActive="bg-accent"
                [routerLinkActiveOptions]="{ exact: true }"
                ariaCurrentWhenActive="page"
                class="flex items-center justify-between rounded-md px-2 py-1.5 pointer-coarse:min-h-11 outline-none transition-colors duration-(--duration-fast) hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
              >
                {{ section.title }}
                <span class="font-normal text-muted-foreground">{{ section.count }}</span>
              </a>
            } @else {
              <span class="block px-2 py-1.5">{{ section.title }}</span>
            }
          </h2>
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
                      class="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 pointer-coarse:min-h-11 outline-none transition-colors duration-(--duration-fast) hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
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
      } @empty {
        <p class="px-2 py-1.5 text-muted-foreground" role="status">Nothing matches "{{ query() }}". Try a shorter word.</p>
      }
    </nav>
  `,
})
export class SiteSidebar {
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  protected readonly query = signal('');
  protected readonly sections = computed(() => {
    const words = this.query().toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return SECTIONS;
    return SECTIONS.map((section) => ({
      ...section,
      groups: section.groups
        .map((group) => ({
          ...group,
          links: group.links.filter((link) => words.every((word) => `${link.label} ${group.title}`.toLowerCase().includes(word))),
        }))
        .filter((group) => group.links.length),
    })).filter((section) => section.groups.length);
  });

  constructor() {
    this.revealCurrent();
    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof NavigationEnd) this.revealCurrent();
    });
  }

  protected onQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected openFirst(): void {
    const first = this.query().trim() && this.sections()[0]?.groups[0]?.links[0];
    if (first) void this.router.navigateByUrl(first.path);
  }

  /** Scrolls only the list, and only when the current page is out of sight. */
  private revealCurrent(): void {
    afterNextRender(
      () => {
        const list = this.list().nativeElement;
        const current = list.querySelector<HTMLElement>('[aria-current=page]');
        if (!current) return;
        const top = current.offsetTop - list.scrollTop;
        if (top < 0 || top > list.clientHeight - current.offsetHeight) list.scrollTop = current.offsetTop - list.clientHeight / 2;
      },
      { injector: this.injector },
    );
  }
}
