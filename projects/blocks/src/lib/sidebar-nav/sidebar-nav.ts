import { A11yModule } from '@angular/cdk/a11y';
import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, input, model, output, signal } from '@angular/core';
import { HlmButtonImports, HlmSkeletonImports, HlmTooltipImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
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
   * One of `dashboard`, `analytics`, `users`, `billing`, `settings`, `projects`, `inbox`, `security` or `docs`.
   * Others show a circle. Add your own to `ICON_MAP` and `provideIcons` in this file.
   */
  readonly icon?: string;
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
 */
@Component({
  selector: 'arc-sidebar-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    A11yModule,
    NgTemplateOutlet,
    NgIcon,
    HlmButtonImports,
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
    }),
  ],
  host: {
    class: 'block min-w-0',
    '[class.max-md:contents]': '!showMobileBar()',
  },
  template: `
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
            position="right"
            (click)="collapsed.set(false)"
          >
            <ng-icon name="lucidePanelLeftOpen" aria-hidden="true" />
          </button>
        }
      </div>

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
          @for (group of groups(); track group.id) {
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
                    <button
                      type="button"
                      [disabled]="item.disabled ?? false"
                      [attr.aria-label]="rail ? railName(item) : null"
                      [attr.aria-current]="active ? 'page' : holdsActive ? 'true' : null"
                      [attr.aria-expanded]="hasChildren ? expanded : null"
                      [hlmTooltip]="rail ? item.label : null"
                      position="right"
                      (click)="onItemClick(item, hasChildren, rail)"
                      class="cursor-pointer disabled:cursor-default flex min-h-9 w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium outline-none pointer-coarse:min-h-11 transition-colors duration-(--duration-fast) focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
                      [class]="
                        active || holdsActive
                          ? 'bg-accent text-accent-foreground'
                          : 'text-muted-foreground hover:bg-hover active:bg-accent hover:text-foreground'
                      "
                    >
                      <ng-icon
                        [name]="resolveIcon(item.icon)"
                        class="icon-4 shrink-0"
                        aria-hidden="true"
                      />
                      @if (isMobile || !collapsed()) {
                        <span class="min-w-0 flex-1 truncate text-start">{{ item.label }}</span>
                        @if (item.badge !== undefined) {
                          <span
                            class="shrink-0 text-sm font-normal text-muted-foreground tabular-nums"
                          >
                            {{ item.badge }}
                          </span>
                        }
                        @if (hasChildren) {
                          <ng-icon
                            name="lucideChevronRight"
                            class="icon-3.5 shrink-0 transition-transform duration-(--duration-fast)"
                            [class.rotate-90]="expanded"
                            aria-hidden="true"
                          />
                        }
                      }
                    </button>

                    @if (hasChildren && expanded) {
                      <ul class="mt-0.5 ms-5 grid gap-0.5 border-s border-border ps-2.5">
                        @for (child of item.children!; track child.id) {
                          @let childActive = activeId() === child.id;
                          <li>
                            <button
                              type="button"
                              [disabled]="child.disabled ?? false"
                              [attr.aria-current]="childActive ? 'page' : null"
                              (click)="selectLeaf(child)"
                              class="cursor-pointer disabled:cursor-default flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-sm outline-none pointer-coarse:min-h-11 transition-colors duration-(--duration-fast) focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
                              [class]="
                                childActive
                                  ? 'bg-accent text-accent-foreground'
                                  : 'text-muted-foreground hover:bg-hover active:bg-accent hover:text-foreground'
                              "
                            >
                              <span class="min-w-0 flex-1 truncate text-start">{{
                                child.label
                              }}</span>
                              @if (child.badge !== undefined) {
                                <span class="text-sm tabular-nums text-muted-foreground">
                                  {{ child.badge }}
                                </span>
                              }
                            </button>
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
              Add a group to show navigation here.
            </p>
          }
        }
      </nav>

      <!-- Footer -->
      @if (footerTitle()) {
        <div
          class="border-t border-border p-3"
          [class.flex]="!isMobile && collapsed()"
          [class.justify-center]="!isMobile && collapsed()"
        >
          <div class="flex items-center gap-2.5">
            <span
              class="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-xs font-medium text-foreground"
              aria-hidden="true"
            >
              {{ footerInitial() }}
            </span>
            @if (isMobile || !collapsed()) {
              <div class="min-w-0">
                <p class="truncate text-sm font-medium text-foreground">{{ footerTitle() }}</p>
                @if (footerSubtitle()) {
                  <p class="truncate text-sm text-muted-foreground">{{ footerSubtitle() }}</p>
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

    <!-- Mobile slide-over drawer -->
    @if (mobileOpen()) {
      <div
        class="fixed inset-0 z-50 flex md:hidden"
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="brandName() + ' navigation'"
        (keydown.escape)="mobileOpen.set(false)"
      >
        <button
          type="button"
          aria-label="Close navigation menu"
          class="cursor-pointer fixed inset-0 animate-in fade-in-0 bg-black/50 duration-(--duration-base)"
          (click)="mobileOpen.set(false)"
        ></button>
        <aside
          cdkTrapFocus
          cdkTrapFocusAutoCapture
          class="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-e border-border bg-card text-card-foreground shadow-dialog animate-in slide-in-from-left rtl:slide-in-from-right duration-(--duration-base)"
        >
          <ng-container *ngTemplateOutlet="navBody; context: { isMobile: true }" />
        </aside>
      </div>
    }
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
  /** Displays loading skeletons when `true`. */
  readonly loading = input(false);

  /** Currently active item id (two-way bindable). */
  readonly activeId = model<string>();
  /** Desktop collapsed state (two-way bindable). */
  readonly collapsed = model(false);
  /** Mobile drawer open state (two-way bindable). */
  readonly mobileOpen = model(false);

  /** Emitted when a navigation item is selected. */
  readonly itemSelect = output<SidebarNavItem>();

  protected readonly skeletonRows = [1, 2, 3, 4, 5, 6];
  private readonly expandedIds = signal<ReadonlySet<string>>(new Set());
  /** Item whose submenu has the current page. */
  protected readonly activeParentId = computed(() => {
    const active = this.activeId();
    return this.groups()
      .flatMap((group) => group.items)
      .find((item) => item.children?.some((child) => child.id === active))?.id;
  });

  constructor() {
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
    return ICON_MAP[key] ?? 'lucideCircle';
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
    this.selectLeaf(item);
  }

  protected selectLeaf(item: SidebarNavItem): void {
    this.activeId.set(item.id);
    this.itemSelect.emit(item);
    this.mobileOpen.set(false);
  }
}
