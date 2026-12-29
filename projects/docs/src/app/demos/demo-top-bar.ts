import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import {
  HlmAvatarImports,
  HlmButtonImports,
  HlmDialogImports,
  HlmDropdownMenuImports,
  HlmInputImports,
  HlmPopoverImports,
  HlmSkeletonImports,
} from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBell, lucideChevronRight, lucideMenu, lucideSearch } from '@ng-icons/lucide';

export interface TopBarBreadcrumb {
  readonly id: string;
  readonly label: string;
  readonly href?: string;
}
export interface TopBarCommand {
  readonly id: string;
  readonly label: string;
  readonly group: string;
  readonly shortcut?: string;
}
export interface TopBarNotification {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly time: string;
  readonly read?: boolean;
  readonly tone?: 'primary' | 'success' | 'warning' | 'danger';
}
export interface TopBarUser {
  readonly name: string;
  readonly email: string;
  readonly role?: string;
  readonly initials: string;
}
export interface TopBarMenuItem {
  readonly id: string;
  readonly label: string;
  readonly variant?: 'default' | 'destructive';
  readonly dividerBefore?: boolean;
}

const DEMO_TRAIL: readonly TopBarBreadcrumb[] = [
  { id: 'home', label: 'Northstar Labs' },
  { id: 'reports', label: 'Reports' },
];
const DEMO_COMMANDS: readonly TopBarCommand[] = [
  { id: 'reports', label: 'Open reports', group: 'Go to', shortcut: 'G R' },
  { id: 'customers', label: 'Open customers', group: 'Go to', shortcut: 'G C' },
  { id: 'invite', label: 'Invite a teammate', group: 'Actions' },
];
const DEMO_ALERTS: readonly TopBarNotification[] = [
  {
    id: 'n1',
    title: 'Export finished',
    description: 'Your December report is ready.',
    time: '4m ago',
    tone: 'success',
  },
  {
    id: 'n2',
    title: 'Usage at 80%',
    description: 'API calls are close to the plan limit.',
    time: '1h ago',
    tone: 'warning',
  },
];
const DEMO_MENU: readonly TopBarMenuItem[] = [
  { id: 'account', label: 'Account' },
  { id: 'sign-out', label: 'Sign out', variant: 'destructive', dividerBefore: true },
];

/**
 * Independently authored demo-only preview for the `top-bar` docs page and templates.
 * Isolated from the private Pro `ArcTopBar` implementation.
 */
@Component({
  selector: 'app-demo-top-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    HlmAvatarImports,
    HlmButtonImports,
    HlmDialogImports,
    HlmDropdownMenuImports,
    HlmInputImports,
    HlmPopoverImports,
    HlmSkeletonImports,
    NgIcon,
  ],
  providers: [provideIcons({ lucideBell, lucideChevronRight, lucideMenu, lucideSearch })],
  host: { class: '@container block min-w-0' },
  template: `
    <div class="flex min-h-14 items-center gap-2 border-border bg-card px-3 py-2 text-card-foreground" [class]="flush() ? 'border-b' : 'rounded-lg border shadow-panel'">
      @if (showMenuButton()) {
      <button
        hlmBtn
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Toggle menu"
        (click)="menuToggle.emit()"
      >
        <ng-icon name="lucideMenu" aria-hidden="true" />
      </button>
      }
      @if (loading()) {
        <div class="flex h-9 flex-1 items-center justify-between gap-3" role="status" aria-busy="true" aria-label="Loading the top bar">
          <hlm-skeleton class="h-4 w-40" />
          <span class="flex items-center gap-3"><hlm-skeleton class="h-8 w-24" /><hlm-skeleton class="size-8 rounded-full" /></span>
        </div>
      } @else {

      <nav aria-label="Breadcrumb" class="min-w-0 flex-1">
        <ol class="flex items-center gap-1 text-sm">
          @for (crumb of breadcrumbs(); track crumb.id; let last = $last) {
            <li
              class="items-center gap-1 truncate"
              [class]="
                last ? 'flex font-medium text-foreground' : 'hidden text-muted-foreground @4xl:flex'
              "
              [attr.aria-current]="last ? 'page' : null"
            >
              @if (crumb.href && !last) {
                <a class="rounded-sm outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring" [href]="crumb.href">{{ crumb.label }}</a>
              } @else {
                <span>{{ crumb.label }}</span>
              }
              @if (!last) {
                <ng-icon name="lucideChevronRight" class="icon-3.5 rtl:rotate-180" aria-hidden="true" />
              }
            </li>
          }
        </ol>
      </nav>

      <hlm-dialog (closed)="term.set('')">
        <button hlmBtn type="button" variant="outline" size="sm" class="gap-2 text-muted-foreground @2xl:w-56 @2xl:justify-start @3xl:w-72 @5xl:w-96" hlmDialogTrigger>
          <ng-icon name="lucideSearch" aria-hidden="true" />
          <span class="sr-only truncate @2xl:not-sr-only">{{ searchPlaceholder() }}</span>
        </button>
        <hlm-dialog-content *hlmDialogPortal="let ctx">
          <hlm-dialog-header>
            <h3 hlmDialogTitle>Jump to</h3>
            <p hlmDialogDescription>Search pages and actions.</p>
          </hlm-dialog-header>
          <input
            hlmInput
            type="search"
            aria-label="Search commands"
            [placeholder]="searchPlaceholder()"
            [value]="term()"
            (input)="onTerm($event)"
          />
          <ul class="grid h-72 content-start gap-1 overflow-y-auto">
            @for (command of matches(); track command.id) {
              <li>
                <button
                  hlmBtn
                  type="button"
                  variant="ghost"
                  class="w-full justify-between"
                  (click)="run(command); ctx.close()"
                >
                  <span>{{ command.label }}</span>
                  <span class="text-xs text-muted-foreground">{{
                    command.shortcut ?? command.group
                  }}</span>
                </button>
              </li>
            } @empty {
              <li class="py-4 text-center text-sm text-muted-foreground">
                Nothing matches “{{ term() }}”
              </li>
            }
          </ul>
        </hlm-dialog-content>
      </hlm-dialog>

      <hlm-popover align="end" sideOffset="6">
        <button
          hlmBtn
          type="button"
          variant="ghost"
          size="icon"
          class="relative"
          hlmPopoverTrigger
          [attr.aria-label]="'Notifications, ' + unread() + ' unread'"
        >
          <ng-icon name="lucideBell" aria-hidden="true" />
          @if (unread() > 0) {
            <span
              class="absolute end-1.5 top-1.5 size-2 rounded-full bg-primary"
              aria-hidden="true"
            ></span>
          }
        </button>
        <hlm-popover-content *hlmPopoverPortal class="w-80">
          <div class="flex items-center justify-between gap-2">
            <h3 class="text-sm font-semibold">Notifications</h3>
            <button
              hlmBtn
              type="button"
              variant="ghost"
              size="xs"
              [disabled]="unread() === 0"
              (click)="clearUnread()"
            >
              Mark all read
            </button>
          </div>
          <ul class="mt-2 grid gap-3">
            @for (alert of notifications(); track alert.id) {
              <li class="text-sm">
                <p class="flex justify-between gap-2 font-medium">
                  {{ alert.title }}
                  <span class="shrink-0 text-xs font-normal text-muted-foreground">{{
                    alert.time
                  }}</span>
                </p>
                <p class="text-muted-foreground">{{ alert.description }}</p>
              </li>
            } @empty {
              <li class="text-sm text-muted-foreground">
                No notifications. New ones will appear here.
              </li>
            }
          </ul>
        </hlm-popover-content>
      </hlm-popover>

      <button
        type="button"
        class="cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
        align="end"
        [hlmDropdownMenuTrigger]="accountMenu"
      >
        <span class="sr-only">Account menu for {{ user().name }}</span>
        <hlm-avatar size="sm" aria-hidden="true"
          ><span hlmAvatarFallback>{{ user().initials }}</span></hlm-avatar
        >
      </button>
      <ng-template #accountMenu>
        <hlm-dropdown-menu class="w-48">
          <hlm-dropdown-menu-label>{{ user().name }}</hlm-dropdown-menu-label>
          @for (entry of userMenuItems(); track entry.id) {
            @if (entry.dividerBefore) {
              <hlm-dropdown-menu-separator />
            }
            <button
              hlmDropdownMenuItem
              type="button"
              [variant]="entry.variant ?? 'default'"
              (triggered)="choose(entry)"
            >
              {{ entry.label }}
            </button>
          }
        </hlm-dropdown-menu>
      </ng-template>
      }
    </div>
    <p class="sr-only" aria-live="polite">{{ status() }}</p>
  `,
})
export class DemoTopBar {
  /** Trail shown on the left, current page last. */
  readonly breadcrumbs = input<readonly TopBarBreadcrumb[]>(DEMO_TRAIL);
  /** Entries offered by the search dialog. */
  readonly commands = input<readonly TopBarCommand[]>(DEMO_COMMANDS);
  /** Alerts listed in the bell popover. */
  readonly notifications = input<readonly TopBarNotification[]>(DEMO_ALERTS);
  /** Signed-in person. */
  readonly user = input<TopBarUser>({
    name: 'Maya Patel',
    email: 'maya@northstarlabs.example',
    initials: 'MP',
  });
  /** Entries of the account menu. */
  readonly userMenuItems = input<readonly TopBarMenuItem[]>(DEMO_MENU);

  /** Shows the button that opens the sidebar. */
  readonly showMenuButton = input(true);
  /** Placeholder of the search field. */
  readonly searchPlaceholder = input('Search pages and actions');
  /** Joins the edge of the app: one dividing line instead of a card. */
  readonly flush = input(false);
  /** Placeholder instead of the bar. */
  readonly loading = input(false);

  /** Emits when the menu button is pressed. */
  readonly menuToggle = output<void>();
  /** Emits the chosen search entry. */
  readonly commandSelect = output<TopBarCommand>();
  /** Emits the chosen account menu entry. */
  readonly userMenuSelect = output<TopBarMenuItem>();
  /** Emits when all alerts are marked read. */
  readonly markAllRead = output<void>();

  protected readonly term = signal('');
  protected readonly status = signal('');
  protected readonly unread = linkedSignal(
    () => this.notifications().filter((n) => !n.read).length,
  );
  protected readonly matches = computed(() => {
    const term = this.term().trim().toLowerCase();
    return this.commands().filter((c) => c.label.toLowerCase().includes(term));
  });

  protected onTerm(event: Event): void {
    this.term.set((event.target as HTMLInputElement).value);
  }

  protected choose(entry: TopBarMenuItem): void {
    this.status.set(`${entry.label} selected`);
    this.userMenuSelect.emit(entry);
  }

  protected run(command: TopBarCommand): void {
    this.status.set(`${command.label} selected`);
    this.commandSelect.emit(command);
  }

  protected clearUnread(): void {
    this.unread.set(0);
    this.markAllRead.emit();
  }
}
