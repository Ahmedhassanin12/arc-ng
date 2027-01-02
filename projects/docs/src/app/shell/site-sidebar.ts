import { ChangeDetectionStrategy, Component, ElementRef, Injector, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { HlmInputGroupImports } from '@arc-ng/ui/input-group';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBookOpen, lucideBox, lucideChevronRight, lucideLayoutGrid, lucideSearch, lucideSparkles } from '@ng-icons/lucide';
import type { SiteItem } from '../site-content';
import { ProMark } from '../shared/pro-mark';
import { groupItems, itemPath, itemsOf } from '../site-data';
import { GUIDE_LINKS, type NavLink } from './nav-links';

interface SidebarGroup {
  readonly title: string;
  readonly links: readonly (NavLink & { readonly pro?: boolean })[];
}

const toLink = (item: SiteItem) => ({ label: item.title, path: itemPath(item), pro: item.tier === 'pro' });

const toGroups = (items: readonly SiteItem[]): readonly SidebarGroup[] =>
  groupItems(items).map((group) => ({ title: group.category, links: group.items.map(toLink) }));

/** How the AI section is split. An AI block that is not named here shows under "More". */
const AI_GROUPS: readonly { readonly title: string; readonly names: readonly string[] }[] = [
  { title: 'Chat', names: ['chat-panel', 'prompt-input', 'message-list', 'message-actions', 'suggested-prompts', 'model-picker'] },
  { title: 'Agents', names: ['agent-steps', 'agent-run', 'run-checkpoints', 'approval-queue'] },
  { title: 'Usage', names: ['usage-meter', 'tool-usage'] },
];

const AI = itemsOf('block').filter((item) => item.category === 'AI');
const OTHER_BLOCKS = itemsOf('block').filter((item) => item.category !== 'AI');

const aiGroups: readonly SidebarGroup[] = [
  ...AI_GROUPS.map(({ title, names }) => ({ title, links: names.flatMap((name) => AI.filter((item) => item.name === name)).map(toLink) })),
  { title: 'More', links: AI.filter((item) => !AI_GROUPS.some((group) => group.names.includes(item.name))).map(toLink) },
].filter((group) => group.links.length);

interface SidebarSection {
  readonly title: string;
  readonly icon: string;
  readonly path?: string;
  readonly count?: number;
  readonly groups: readonly SidebarGroup[];
}

const SECTIONS: readonly SidebarSection[] = [
  { title: 'Guides', icon: 'lucideBookOpen', groups: [{ title: '', links: GUIDE_LINKS }] },
  { title: 'Components', icon: 'lucideBox', path: '/components', count: itemsOf('component').length, groups: toGroups(itemsOf('component')) },
  { title: 'AI', icon: 'lucideSparkles', count: AI.length, groups: aiGroups },
  { title: 'Blocks', icon: 'lucideLayoutGrid', path: '/blocks', count: OTHER_BLOCKS.length, groups: toGroups(OTHER_BLOCKS) },
];

/** Every row of the list: the same shape, and the same colour under the pointer. */
const ROW =
  'flex min-h-8 items-center gap-2 rounded-md px-2 py-1.5 pointer-coarse:min-h-11 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset';
const HOVER = 'transition-colors duration-(--duration-fast) hover:bg-hover';
const HEADER = `${ROW} ${HOVER} cursor-pointer active:bg-accent`;

/**
 * Search and links for every guide, component and block. The parent sets its place and size,
 * and may put a button beside the search.
 */
@Component({
  selector: 'app-site-sidebar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmInputGroupImports, NgIcon, ProMark, RouterLink, RouterLinkActive],
  providers: [provideIcons({ lucideBookOpen, lucideBox, lucideChevronRight, lucideLayoutGrid, lucideSearch, lucideSparkles })],
  host: { class: 'flex-col' },
  template: `
    <div class="flex items-center gap-1 px-3 pt-3 pb-1">
      <hlm-input-group
        class="min-w-0 flex-1 rounded-full border-transparent bg-muted ps-1 hover:bg-[color-mix(in_oklch,var(--muted),var(--foreground)_4%)]"
      >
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
      <ng-content />
    </div>

    <nav
      #list
      aria-label="Documentation"
      class="site-fade-list relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pt-4 pb-10 text-sm"
    >
      @for (section of sections(); track section.title) {
        @let sectionOpen = isOpen(section.title);
        <div class="not-first:mt-4">
          <h2 class="flex items-center rounded-md font-semibold" [class]="section.path ? (isCurrent(section.path) ? 'bg-accent' : hover) : ''">
            @if (section.path) {
              <a
                [routerLink]="section.path"
                routerLinkActive
                [routerLinkActiveOptions]="{ exact: true }"
                ariaCurrentWhenActive="page"
                [class]="row + ' flex-1'"
              >
                <ng-icon [name]="section.icon" class="icon-4 icon-muted-foreground" aria-hidden="true" />
                <span class="flex-1 text-start">{{ section.title }}</span>
                <span class="font-normal text-muted-foreground">{{ section.count }}</span>
              </a>
              <button type="button" [class]="row + ' cursor-pointer justify-center pointer-coarse:min-w-11'" [attr.aria-label]="section.title + ' list'" [attr.aria-expanded]="sectionOpen" (click)="toggle(section.title)">
                <ng-icon name="lucideChevronRight" class="icon-4 icon-muted-foreground transition-transform duration-(--duration-fast) ease-standard" [class]="sectionOpen ? 'rotate-90' : 'rtl:rotate-180'" aria-hidden="true" />
              </button>
            } @else {
              <button type="button" [class]="header + ' w-full'" [attr.aria-expanded]="sectionOpen" (click)="toggle(section.title)">
                <ng-icon [name]="section.icon" class="icon-4 icon-muted-foreground" aria-hidden="true" />
                <span class="flex-1 text-start">{{ section.title }}</span>
                <span class="flex items-center gap-2 font-normal text-muted-foreground">
                  {{ section.count }}
                  <ng-icon name="lucideChevronRight" class="icon-4 icon-muted-foreground transition-transform duration-(--duration-fast) ease-standard" [class]="sectionOpen ? 'rotate-90' : 'rtl:rotate-180'" aria-hidden="true" />
                </span>
              </button>
            }
          </h2>
          <!-- Closed lists stay in the page, so search engines still find every link. -->
          <div class="grid gap-3 pt-1" [class.hidden]="!sectionOpen">
          @for (group of section.groups; track group.title) {
            <div>
              @if (group.title) {
                <!-- Like a tree: between the icon of the section and the links of the group. -->
                <h3 class="py-1 ps-5 pe-2 font-medium">{{ group.title }}</h3>
              }
              <ul>
                @for (link of group.links; track link.path) {
                  <li>
                    <a
                      [routerLink]="link.path"
                      routerLinkActive="bg-accent font-medium"
                      [routerLinkActiveOptions]="{ exact: true }"
                      ariaCurrentWhenActive="page"
                      [class]="header + ' justify-between ps-8 text-muted-foreground hover:text-foreground aria-[current=page]:text-foreground'"
                    >
                      {{ link.label }}
                      @if (link.pro) {
                        <app-pro-mark />
                      }
                    </a>
                  </li>
                }
              </ul>
            </div>
          }
          </div>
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
  protected readonly header = HEADER;
  protected readonly row = ROW;
  protected readonly hover = HOVER;
  /** Sections the reader closed. */
  private readonly closed = signal<ReadonlySet<string>>(new Set());
  private readonly url = signal(this.router.url);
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
      if (!(event instanceof NavigationEnd)) return;
      this.url.set(event.urlAfterRedirects);
      this.openCurrent();
      this.revealCurrent();
    });
  }

  protected onQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  /** Everything is open while searching, so that no match is hidden. */
  protected isOpen(title: string): boolean {
    return !!this.query().trim() || !this.closed().has(title);
  }

  protected toggle(title: string): void {
    this.closed.update((closed) => {
      const next = new Set(closed);
      if (!next.delete(title)) next.add(title);
      return next;
    });
  }

  protected isCurrent(path: string): boolean {
    return this.url().split(/[?#]/)[0] === path;
  }

  /** Opens the section around the page the reader went to. */
  private openCurrent(): void {
    const section = SECTIONS.find((candidate) => candidate.groups.some((group) => group.links.some((link) => this.isCurrent(link.path))));
    if (section && this.closed().has(section.title)) this.toggle(section.title);
  }

  protected openFirst(): void {
    const first = this.query().trim() && this.sections()[0]?.groups[0]?.links[0];
    if (first) void this.router.navigateByUrl(first.path);
  }

  /** Scrolls only the list, and only when the current page is out of sight. */
  revealCurrent(): void {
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
