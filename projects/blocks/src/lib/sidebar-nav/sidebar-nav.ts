import { Directionality } from '@angular/cdk/bidi';
import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Injector,
  TemplateRef,
  afterNextRender,
  computed,
  contentChild,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HlmButtonImports, HlmSheetImports, HlmSkeletonImports, HlmTooltipImports } from '@arc-ng/ui';
import { NgIcon, injectNgIcons, provideIcons } from '@ng-icons/core';
import {
  lucideBarChart3,
  lucideChevronRight,
  lucideCircle,
  lucideCreditCard,
  lucideFileText,
  lucideFolderKanban,
  lucideInbox,
  lucideLayoutDashboard,
  lucideMenu,
  lucidePanelLeftClose,
  lucidePanelLeftOpen,
  lucideSearch,
  lucideSettings,
  lucideShield,
  lucideUsers,
  lucideX,
} from '@ng-icons/lucide';

export interface SidebarNavItem {
  /** Stable unique item id. */
  readonly id: string;
  /** Visible navigation label. */
  readonly label: string;
  /**
   * One of `dashboard`, `analytics`, `users`, `billing`, `settings`, `projects`, `inbox`, `security` or `docs`,
   * or the name of an icon your app gives to `provideIcons`, such as `lucideRocket`. Others show a circle.
   */
  readonly icon?: string;
  /**
   * Page of your app, as in `routerLink`: `'/reports'` or `['/projects', id]`. Makes the item a real link,
   * and selects it while that page or one below it is open. An item with `children` opens them instead.
   */
  readonly link?: string | readonly unknown[];
  /** Address outside the router, such as `https://example.com/help`. Makes the item a real link. */
  readonly href?: string;
  /** A dot of `--chart-1` to `--chart-6` in place of the icon, to tell projects apart. */
  readonly color?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Optional count or short pill badge. */
  readonly badge?: string | number;
  /** Disables interaction for this item. */
  readonly disabled?: boolean;
  /** Pages below this one. Only one level is shown, without icons. */
  readonly children?: readonly SidebarNavItem[];
}

export interface SidebarNavGroup {
  /** Stable unique group id. */
  readonly id: string;
  /** Optional section heading shown above the items when expanded. */
  readonly label?: string;
  /** Navigation items in this group. */
  readonly items: readonly SidebarNavItem[];
}

/** What the `#footer` template receives. */
export interface SidebarNavFooterContext {
  /** Whether there is only room for an icon. */
  readonly collapsed: boolean;
}

const ICON_MAP: Readonly<Record<string, string>> = {
  dashboard: 'lucideLayoutDashboard',
  analytics: 'lucideBarChart3',
  users: 'lucideUsers',
  billing: 'lucideCreditCard',
  settings: 'lucideSettings',
  projects: 'lucideFolderKanban',
  inbox: 'lucideInbox',
  security: 'lucideShield',
  docs: 'lucideFileText',
};

/**
 * Block: Sidebar Navigation (free)
 * Collapsible sidebar rail with nested submenus, collapsed tooltips, badge counts,
 * focus-trapped mobile drawer, loading skeletons, and empty state.
 *
 * @example
 * <arc-sidebar-nav
 *   brandName="Northstar Labs"
 *   [groups]="navGroups"
 *   [(activeId)]="activeNavId"
 *   [(collapsed)]="sidebarCollapsed"
 *   [(mobileOpen)]="drawerOpen" />
 *
 * A short card can sit above the footer, and `searchable` adds a field that filters the items:
 *   <ng-template #summary>...</ng-template>
 *
 * An account menu, or anything else, can go at the bottom:
 *   <ng-template #footer let-collapsed="collapsed">...</ng-template>
 */
@Component({
  selector: 'arc-sidebar-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgTemplateOutlet,
    NgIcon,
    RouterLink,
    HlmButtonImports,
    HlmSheetImports,
    HlmSkeletonImports,
    HlmTooltipImports,
  ],
  providers: [
    provideIcons({
      lucideLayoutDashboard,
      lucideBarChart3,
      lucideUsers,
      lucideCreditCard,
      lucideSettings,
      lucideFolderKanban,
      lucideInbox,
      lucideShield,
      lucideFileText,
      lucideChevronRight,
      lucidePanelLeftClose,
      lucidePanelLeftOpen,
      lucideMenu,
      lucideX,
      lucideCircle,
      lucideSearch,
    }),
  ],
  host: {
    class: 'block min-w-0',
    '[class.max-md:contents]': '!showMobileBar()',
  },
  template: `
    <!-- One item: a link when it has an address, and a button otherwise. -->
    <ng-template
      #row
      let-item="item"
      let-child="child"
      let-rail="rail"
      let-expanded="expanded"
      let-current="current"
    >
      @let look = rowClass(!!child, !!current);
      @if (kindOf(item) === 'link') {
        <a
          [routerLink]="item.link"
          [attr.aria-label]="rail ? railName(item) : null"
          [attr.aria-current]="current"
          [hlmTooltip]="rail ? item.label : null"
          [position]="direction() === 'rtl' ? 'left' : 'right'"
          (click)="onLinkClick(item, $event)"
          class="cursor-pointer flex w-full items-center rounded-md text-sm outline-none pointer-coarse:min-h-11 transition-colors duration-(--duration-fast) focus-visible:ring-2 focus-visible:ring-ring"
          [class]="look"
        >
          <ng-container *ngTemplateOutlet="rowContent; context: { item, child, rail, expanded }" />
        </a>
      } @else if (kindOf(item) === 'href') {
        <a
          [href]="item.href"
          [attr.aria-label]="rail ? railName(item) : null"
          [attr.aria-current]="current"
          [hlmTooltip]="rail ? item.label : null"
          [position]="direction() === 'rtl' ? 'left' : 'right'"
          (click)="onLinkClick(item, $event)"
          class="cursor-pointer flex w-full items-center rounded-md text-sm outline-none pointer-coarse:min-h-11 transition-colors duration-(--duration-fast) focus-visible:ring-2 focus-visible:ring-ring"
          [class]="look"
        >
          <ng-container *ngTemplateOutlet="rowContent; context: { item, child, rail, expanded }" />
        </a>
      } @else {
        <button
          type="button"
          [disabled]="item.disabled ?? false"
          [attr.aria-expanded]="expanded"
          [attr.aria-label]="rail ? railName(item) : null"
          [attr.aria-current]="current"
          [hlmTooltip]="rail ? item.label : null"
          [position]="direction() === 'rtl' ? 'left' : 'right'"
          (click)="onItemClick(item, expanded !== null, !!rail)"
          class="cursor-pointer disabled:cursor-default flex w-full items-center rounded-md text-sm outline-none pointer-coarse:min-h-11 transition-colors duration-(--duration-fast) focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
          [class]="look"
        >
          <ng-container *ngTemplateOutlet="rowContent; context: { item, child, rail, expanded }" />
        </button>
      }
    </ng-template>

    <ng-template
      #rowContent
      let-item="item"
      let-child="child"
      let-rail="rail"
      let-expanded="expanded"
    >
      @if (!child && item.color) {
        <span class="grid size-4 shrink-0 place-items-center" aria-hidden="true">
          <span class="size-2.5 rounded-full" [style.background-color]="'var(--chart-' + item.color + ')'"></span>
        </span>
      } @else if (!child) {
        <ng-icon [name]="resolveIcon(item.icon)" class="icon-4 shrink-0" aria-hidden="true" />
      }
      @if (!rail) {
        <span class="min-w-0 flex-1 truncate text-start">{{ item.label }}</span>
        @if (item.badge !== undefined) {
          <span class="shrink-0 rounded-sm bg-muted px-1.5 text-xs/5 font-medium text-muted-foreground tabular-nums">
            {{ item.badge }}
          </span>
        }
        @if (expanded !== null) {
          <ng-icon
            name="lucideChevronRight"
            class="icon-3.5 shrink-0 transition-transform duration-(--duration-fast)"
            [class.rotate-90]="expanded"
            [class.rtl:rotate-180]="!expanded"
            aria-hidden="true"
          />
        }
      }
    </ng-template>

    <ng-template #navBody let-isMobile="isMobile">
      <!-- Brand header -->
      <div
        class="flex h-14 items-center gap-2.5 border-b border-border px-3"
        [class.justify-center]="!isMobile && collapsed()"
      >
        @if (isMobile || !collapsed() || !collapsible()) {
          <span
            class="grid size-8 shrink-0 place-items-center rounded-md bg-primary text-sm font-semibold text-primary-foreground"
            aria-hidden="true"
          >
            {{ brandInitial() }}
          </span>
        }
        @if (isMobile || !collapsed()) {
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-semibold text-foreground">{{ brandName() }}</p>
            @if (brandSubtitle()) {
              <p class="truncate text-sm text-muted-foreground">{{ brandSubtitle() }}</p>
            }
          </div>
        }
        @if (isMobile) {
          <button
            hlmBtn
            variant="ghost"
            size="icon-sm"
            type="button"
            aria-label="Close navigation menu"
            (click)="mobileOpen.set(false)"
          >
            <ng-icon name="lucideX" aria-hidden="true" />
          </button>
        } @else if (collapsible() && !collapsed()) {
          <button
            hlmBtn
            variant="ghost"
            size="icon-sm"
            type="button"
            aria-label="Collapse sidebar"
            (click)="collapsed.set(true)"
          >
            <ng-icon name="lucidePanelLeftClose" aria-hidden="true" />
          </button>
        } @else if (collapsible()) {
          <button
            hlmBtn
            variant="ghost"
            size="icon-sm"
            type="button"
            aria-label="Expand sidebar"
            hlmTooltip="Expand sidebar"
            [position]="direction() === 'rtl' ? 'left' : 'right'"
            (click)="collapsed.set(false)"
          >
            <ng-icon name="lucidePanelLeftOpen" aria-hidden="true" />
          </button>
        }
      </div>

      @if (searchable()) {
        <div class="px-2.5 pt-2.5">
          @if (isMobile || !collapsed()) {
            <label class="flex h-9 items-center gap-2 rounded-md border border-input bg-background px-2.5 pointer-coarse:min-h-11 focus-within:ring-2 focus-within:ring-ring">
              <ng-icon name="lucideSearch" class="icon-4 shrink-0 icon-muted-foreground" aria-hidden="true" />
              <input
                type="search"
                class="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                [placeholder]="searchPlaceholder()"
                [attr.aria-label]="searchPlaceholder()"
                [value]="query()"
                (input)="search($event)"
                (keydown.escape)="query.set('')"
              />
            </label>
          } @else {
            <!-- The rail has no room for a field, so this opens the sidebar. -->
            <button
              hlmBtn
              variant="ghost"
              size="icon"
              type="button"
              class="w-full text-muted-foreground"
              [attr.aria-label]="searchPlaceholder()"
              (click)="collapsed.set(false)"
            >
              <ng-icon name="lucideSearch" aria-hidden="true" />
            </button>
          }
        </div>
      }

      <!-- Scrollable nav groups -->
      <nav
        class="flex-1 overflow-x-hidden overflow-y-auto p-2.5"
        aria-label="Sidebar navigation"
        [attr.aria-busy]="loading() ? 'true' : null"
      >
        @if (loading()) {
          <div class="grid gap-3 p-1">
            @for (sk of skeletonRows; track sk) {
              <div class="flex items-center gap-2.5">
                <hlm-skeleton class="size-4 shrink-0 rounded-sm" />
                @if (isMobile || !collapsed()) {
                  <hlm-skeleton class="h-4 flex-1" />
                }
              </div>
            }
          </div>
        } @else {
          @for (group of shownGroups(); track group.id) {
            <div class="mb-4 last:mb-0">
              @if (group.label) {
                <!-- Keeps its space when collapsed, so the items below stay where they are. -->
                <p
                  class="mb-1 truncate px-3 text-sm text-muted-foreground"
                  [class.invisible]="!isMobile && collapsed()"
                >
                  {{ group.label }}
                </p>
              }
              <ul class="grid gap-0.5">
                @for (item of group.items; track item.id) {
                  @let rail = !isMobile && collapsed();
                  @let hasChildren = (item.children?.length ?? 0) > 0;
                  @let expanded = isExpanded(item.id) && !rail;
                  <!-- A closed parent stands in for the current page inside it. -->
                  @let holdsActive = activeParentId() === item.id && !expanded;
                  @let active = activeId() === item.id;
                  <li>
                    <ng-container
                      *ngTemplateOutlet="
                        row;
                        context: {
                          item,
                          rail,
                          expanded: hasChildren ? expanded : null,
                          current: active ? 'page' : holdsActive ? 'true' : null,
                        }
                      "
                    />

                    @if (hasChildren && expanded) {
                      <ul class="mt-0.5 ms-5 grid gap-0.5 border-s border-border ps-2.5">
                        @for (child of item.children!; track child.id) {
                          <li>
                            <ng-container
                              *ngTemplateOutlet="
                                row;
                                context: { item: child, child: true, expanded: null, current: activeId() === child.id ? 'page' : null }
                              "
                            />
                          </li>
                        }
                      </ul>
                    }
                  </li>
                }
              </ul>
            </div>
          } @empty {
            <p
              class="rounded-md border border-border border-dashed px-3 py-6 text-center text-sm text-muted-foreground"
            >
              {{ query() ? 'Nothing matches. Try another word.' : 'Add a group to show navigation here.' }}
            </p>
          }
        }
      </nav>

      @if (summary(); as template) {
        @if (isMobile || !collapsed()) {
          <div class="px-2.5 pb-2.5">
            <ng-container *ngTemplateOutlet="template" />
          </div>
        }
      }

      <!-- Footer -->
      @if (footer(); as template) {
        <div class="border-t border-border p-2.5">
          <ng-container
            *ngTemplateOutlet="template; context: { collapsed: !isMobile && collapsed() }"
          />
        </div>
      } @else if (footerTitle()) {
        <div
          class="border-t border-border px-3 py-2.5"
          [class.flex]="!isMobile && collapsed()"
          [class.justify-center]="!isMobile && collapsed()"
        >
          <div class="flex items-center gap-2.5">
            <span
              class="grid size-8 shrink-0 place-items-center rounded-full bg-[color-mix(in_oklch,var(--primary)_16%,var(--card))] text-xs font-semibold text-foreground"
              aria-hidden="true"
            >
              {{ footerInitial() }}
            </span>
            @if (isMobile || !collapsed()) {
              <div class="min-w-0">
                <p class="truncate text-sm/5 font-medium text-foreground">{{ footerTitle() }}</p>
                @if (footerSubtitle()) {
                  <p class="truncate text-xs/4 text-muted-foreground">{{ footerSubtitle() }}</p>
                }
              </div>
            }
          </div>
        </div>
      }
    </ng-template>

    <!-- Mobile header trigger bar -->
    @if (showMobileBar()) {
      <div
        class="flex items-center justify-between rounded-lg shadow-panel border border-border bg-card px-3 py-2.5 md:hidden"
      >
        <div class="flex items-center gap-2.5">
          <span
            class="grid size-7 place-items-center rounded-md bg-primary text-xs font-semibold text-primary-foreground"
            aria-hidden="true"
          >
            {{ brandInitial() }}
          </span>
          <span class="text-sm font-semibold text-foreground">{{ brandName() }}</span>
        </div>
        <button
          hlmBtn
          variant="outline"
          size="icon-sm"
          type="button"
          aria-label="Open navigation menu"
          (click)="mobileOpen.set(true)"
        >
          <ng-icon name="lucideMenu" aria-hidden="true" />
        </button>
      </div>
    }

    <!-- Desktop sidebar rail -->
    <aside
      class="hidden h-full flex-col overflow-hidden border-border bg-card text-card-foreground transition-[width] duration-(--duration-base) ease-standard md:flex"
      [class]="flush() ? 'border-e' : 'rounded-lg border shadow-panel'"
      [class.w-64]="!collapsed()"
      [class.w-16]="collapsed()"
    >
      <ng-container *ngTemplateOutlet="navBody; context: { isMobile: false }" />
    </aside>

    <!-- Drawer on phones -->
    <hlm-sheet
      [side]="direction() === 'rtl' ? 'right' : 'left'"
      [state]="mobileOpen() && !wide() ? 'open' : 'closed'"
      [aria-label]="brandName() + ' navigation'"
      (stateChanged)="mobileOpen.set($event === 'open')"
    >
      <hlm-sheet-content
        *hlmSheetPortal
        class="max-w-[85vw] gap-0 bg-card text-card-foreground data-[side=left]:w-72 data-[side=right]:w-72"
        [showCloseButton]="false"
      >
        <ng-container *ngTemplateOutlet="navBody; context: { isMobile: true }" />
      </hlm-sheet-content>
    </hlm-sheet>
  `,
})
export class ArcSidebarNav {
  /** Workspace or product name shown in the header. */
  readonly brandName = input('Arc-NG');
  /** Optional subtitle below `brandName`. */
  readonly brandSubtitle = input<string>();
  /** Grouped navigation items to render. */
  readonly groups = input.required<readonly SidebarNavGroup[]>();
  /** Optional footer title (e.g. user or workspace name). */
  readonly footerTitle = input<string>();
  /** Optional footer subtitle (e.g. plan or email). */
  readonly footerSubtitle = input<string>();
  /** Shows the desktop collapse/expand button when `true`. */
  readonly collapsible = input(true);
  /** Shows the phone bar with the brand and menu button. Turn off when a top bar opens the drawer. */
  readonly showMobileBar = input(true);
  /** Joins the edge of the app: one dividing line instead of a card. */
  readonly flush = input(false);
  /** Shows a field that filters the items by their label. */
  readonly searchable = input(false);
  /** Placeholder and name of that field. */
  readonly searchPlaceholder = input('Search');
  /** Displays loading skeletons when `true`. */
  readonly loading = input(false);

  /** Id of the current item (two-way bindable). Follows the address of the page for items with a `link`. */
  readonly activeId = model<string>();
  /** Desktop collapsed state (two-way bindable). */
  readonly collapsed = model(false);
  /** Mobile drawer open state (two-way bindable). */
  readonly mobileOpen = model(false);

  /** Emitted when an item is selected, but not when its link is opened in a new tab or window. */
  readonly itemSelect = output<SidebarNavItem>();

  /** Optional `<ng-template #footer>`, shown in place of `footerTitle`. */
  protected readonly footer = contentChild<TemplateRef<SidebarNavFooterContext>>('footer');

  /** Optional `<ng-template #summary>`: a short card above the footer, such as usage or a total. */
  protected readonly summary = contentChild<TemplateRef<unknown>>('summary');

  protected readonly query = signal('');
  /** Groups left after the search, with the pages below a matching parent. */
  protected readonly shownGroups = computed(() => {
    const word = this.query().trim().toLowerCase();
    if (!word) return this.groups();
    const has = (item: SidebarNavItem) => item.label.toLowerCase().includes(word);
    return this.groups()
      .map((group) => ({ ...group, items: group.items.filter((item) => has(item) || item.children?.some(has)) }))
      .filter((group) => group.items.length > 0);
  });

  protected search(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    // A match below a closed parent is opened, so it can be seen.
    const word = this.query().trim().toLowerCase();
    if (!word) return;
    const parents = this.groups()
      .flatMap((group) => group.items)
      .filter((item) => item.children?.some((child) => child.label.toLowerCase().includes(word)));
    this.expandedIds.update((ids) => new Set([...ids, ...parents.map((item) => item.id)]));
  }

  protected readonly skeletonRows = [1, 2, 3, 4, 5, 6];
  private readonly expandedIds = signal<ReadonlySet<string>>(new Set());
  /** Item whose submenu has the current page. */
  protected readonly activeParentId = computed(() => {
    const active = this.activeId();
    return this.groups()
      .flatMap((group) => group.items)
      .find((item) => item.children?.some((child) => child.id === active))?.id;
  });

  protected readonly direction = inject(Directionality).valueSignal;
  /** The rail is visible from `md` on, so the drawer closes there. */
  protected readonly wide = signal(false);

  private readonly injector = inject(Injector);
  private readonly providedIcons = injectNgIcons();
  private readonly linkedItems = computed(() =>
    this.groups()
      .flatMap((group) => group.items)
      .flatMap((item) => (item.children?.length ? item.children : [item]))
      .filter((item) => this.kindOf(item) === 'link'),
  );
  /**
   * Item for the open page: the one with the longest matching address. `null` when there is none, and
   * `undefined` before the first page is open. The router is only asked for when an item has a `link`.
   */
  private readonly routedId = computed(() => {
    const items = this.linkedItems();
    if (items.length === 0) return undefined;
    const router = untracked(() => this.injector.get(Router));
    const page = router.lastSuccessfulNavigation()?.finalUrl;
    if (!page) return undefined;
    const relativeTo = untracked(() => this.injector.get(ActivatedRoute));
    const pathOf = (tree: typeof page) => router.serializeUrl(tree).split(/[?#]/)[0];
    const current = pathOf(page);
    let best: { readonly id: string; readonly length: number } | null = null;
    for (const { id, link } of items) {
      const path = pathOf(router.createUrlTree(typeof link === 'string' ? [link] : [...link!], { relativeTo }));
      const matches = current === path || current.startsWith(`${path}/`);
      if (matches && path.length > (best?.length ?? 0)) best = { id, length: path.length };
    }
    return best?.id ?? null;
  });

  constructor() {
    const { defaultView } = inject(DOCUMENT);
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const query = defaultView?.matchMedia?.('(min-width: 48rem)');
      if (!query) return;
      const update = () => this.wide.set(query.matches);
      update();
      query.addEventListener('change', update);
      destroyRef.onDestroy(() => query.removeEventListener('change', update));
    });
    effect(() => {
      const id = this.routedId();
      if (id === undefined) return;
      untracked(() => {
        if (id !== null) this.activeId.set(id);
        else if (this.linkedItems().some((item) => item.id === this.activeId())) this.activeId.set(undefined);
      });
    });
    // Opens the submenu of the current page. The user can still close it.
    effect(() => {
      const parent = this.activeParentId();
      if (parent) this.expandedIds.update((ids) => new Set(ids).add(parent));
    });
  }

  protected brandInitial(): string {
    return this.brandName().trim().charAt(0).toUpperCase() || 'A';
  }

  protected footerInitial(): string {
    return (this.footerTitle() ?? 'U').trim().charAt(0).toUpperCase() || 'U';
  }

  protected resolveIcon(key?: string): string {
    if (!key) return 'lucideCircle';
    return ICON_MAP[key] ?? (this.providedIcons.some((icons) => key in icons) ? key : 'lucideCircle');
  }

  /** A disabled item has nowhere to go, and one with pages below it opens them, so both stay buttons. */
  protected kindOf(item: SidebarNavItem): 'link' | 'href' | 'button' {
    if (item.disabled || item.children?.length) return 'button';
    if (item.link !== undefined) return 'link';
    return item.href === undefined ? 'button' : 'href';
  }

  protected rowClass(child: boolean, current: boolean): string {
    const size = child ? 'gap-2 px-2.5 py-1.5' : 'min-h-9 gap-2.5 px-3 py-2 font-medium';
    const state = current
      ? 'bg-accent text-accent-foreground'
      : 'text-muted-foreground hover:bg-hover active:bg-accent hover:text-foreground';
    return `${size} ${state}`;
  }

  protected isExpanded(id: string): boolean {
    return this.expandedIds().has(id);
  }

  /** The rail shows only the icon, so the button needs its words. */
  protected railName(item: SidebarNavItem): string {
    return item.badge === undefined ? item.label : `${item.label}, ${item.badge}`;
  }

  protected onItemClick(item: SidebarNavItem, hasChildren: boolean, rail: boolean): void {
    if (hasChildren && rail) {
      this.collapsed.set(false);
      this.expandedIds.update((ids) => new Set(ids).add(item.id));
      return;
    }
    if (hasChildren) {
      this.expandedIds.update((current) => {
        const next = new Set(current);
        if (next.has(item.id)) next.delete(item.id);
        else next.add(item.id);
        return next;
      });
      return;
    }
    this.activeId.set(item.id);
    this.itemSelect.emit(item);
    this.mobileOpen.set(false);
  }

  /** The new page selects the item, so a page that refuses to open is never shown as the current one. */
  protected onLinkClick(item: SidebarNavItem, event: MouseEvent): void {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (item.id === this.routedId()) this.activeId.set(item.id);
    this.itemSelect.emit(item);
    this.mobileOpen.set(false);
  }
}
