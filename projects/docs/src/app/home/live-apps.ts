import { ChangeDetectionStrategy, Component, computed, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArcDataTable, ArcSidebarNav, ArcStatsOverview, type DataTableColumn, type DataTableFilter, type SidebarNavGroup, type StatItem } from '@arc-ng/blocks';
import { provideIcons } from '@ng-icons/core';
import { lucideCircleCheck, lucideClock, lucideFolderKanban, lucideUsers } from '@ng-icons/lucide';
import { BlockPreview } from '../block-preview';
import { DemoDateRangePicker, type DateRangePreset } from '../demos/demo-date-range-picker';
import { DemoMultiStepForm, type MultiStepConfig } from '../demos/demo-multi-step-form';
import { InstallCommand } from '../shared/install-command';
import { TierBadge } from '../shared/tier-badge';
import { findItem, itemPath } from '../site-data';
import { HlmBadgeImports } from '@arc-ng/ui';

interface AppView {
  readonly id: string;
  readonly label: string;
  /** Icon name of the sidebar. */
  readonly icon: string;
  /** Blocks on the screen, the sidebar left out. */
  readonly blocks: readonly string[];
  /** Widest the content gets. */
  readonly width?: string;
  /** Count beside the item in the sidebar. */
  readonly count?: number;
}

/** A pinned thing of the app. It opens the screen it belongs to. */
interface Pin {
  readonly id: string;
  readonly label: string;
  readonly view: string;
  readonly color: 1 | 2 | 3 | 4 | 5 | 6;
}

interface SampleApp {
  readonly id: string;
  readonly label: string;
  readonly brand: string;
  readonly subtitle: string;
  readonly person: string;
  readonly role: string;
  /** Accent colour, as a class from styles.css. */
  readonly tone: string;
  readonly views: readonly [AppView, ...AppView[]];
  readonly pinsLabel: string;
  readonly pins: readonly Pin[];
  /** The card at the foot of the sidebar: a figure and how far along it is. */
  readonly summary: { readonly label: string; readonly value: string; readonly note: string; readonly done: number; readonly of: number };
}

/** Four kinds of app, so it is clear that this is not only for dashboards. */
const APPS: readonly [SampleApp, ...SampleApp[]] = [
  {
    id: 'team',
    label: 'Team workspace',
    brand: 'Paperplane',
    subtitle: 'Product team',
    person: 'Maya Patel',
    role: 'Owner',
    tone: 'site-tone-indigo',
    pinsLabel: 'Projects',
    pins: [
      { id: 'pin-web', label: 'Website relaunch', view: 'board', color: 1 },
      { id: 'pin-mobile', label: 'Mobile app', view: 'board', color: 2 },
      { id: 'pin-brand', label: 'Brand files', view: 'files', color: 3 },
    ],
    summary: { label: 'Sprint 14', value: '38', note: 'of 45 cards', done: 8, of: 10 },
    views: [
      { id: 'overview', label: 'Overview', icon: 'dashboard', blocks: ['stats-overview', 'area-chart-card'] },
      { id: 'board', label: 'Roadmap', count: 7, icon: 'projects', blocks: ['kanban-board', 'team-members'] },
      { id: 'files', label: 'Files', icon: 'docs', blocks: ['file-upload'], width: 'max-w-2xl' },
      { id: 'activity', label: 'Activity', count: 3, icon: 'inbox', blocks: ['activity-feed'], width: 'max-w-2xl' },
    ],
  },
  {
    id: 'assistant',
    label: 'AI assistant',
    brand: 'Fieldnote',
    subtitle: 'Assistant',
    person: 'Maya Patel',
    role: 'Member',
    tone: 'site-tone-violet',
    pinsLabel: 'Saved questions',
    pins: [
      { id: 'pin-revenue', label: 'Revenue this month', view: 'chat', color: 1 },
      { id: 'pin-churn', label: 'Who left, and why', view: 'chat', color: 4 },
      { id: 'pin-report', label: 'Weekly report', view: 'tasks', color: 2 },
    ],
    summary: { label: 'Credits', value: '6,200', note: 'credits left', done: 6, of: 10 },
    views: [
      { id: 'chat', label: 'Chat', icon: 'inbox', blocks: ['chat-panel'], width: 'max-w-4xl' },
      { id: 'ideas', label: 'New question', icon: 'docs', blocks: ['suggested-prompts', 'prompt-input'], width: 'max-w-2xl' },
      { id: 'tasks', label: 'Tasks', icon: 'projects', blocks: ['agent-steps'], width: 'max-w-2xl' },
      { id: 'usage', label: 'Usage', icon: 'analytics', blocks: ['usage-meter'], width: 'max-w-2xl' },
    ],
  },
  {
    id: 'booking',
    label: 'Booking',
    brand: 'Harbour Clinic',
    subtitle: 'Front desk',
    person: 'Hannah Brooks',
    role: 'Reception',
    tone: 'site-tone-green',
    pinsLabel: 'Rooms',
    pins: [
      { id: 'pin-room1', label: 'Room 1', view: 'visits', color: 1 },
      { id: 'pin-room2', label: 'Room 2', view: 'visits', color: 2 },
      { id: 'pin-lab', label: 'Blood lab', view: 'visits', color: 5 },
    ],
    summary: { label: 'Today', value: '5', note: 'of 7 confirmed', done: 5, of: 7 },
    views: [
      { id: 'visits', label: 'Appointments', count: 7, icon: 'dashboard', blocks: ['data-table'] },
      { id: 'book', label: 'New appointment', icon: 'docs', blocks: ['multi-step-form'], width: 'max-w-2xl' },
      { id: 'closed', label: 'Closed days', icon: 'settings', blocks: ['date-range-picker'], width: 'max-w-3xl' },
    ],
  },
  {
    id: 'portal',
    label: 'Customer account',
    brand: 'Northstar',
    subtitle: 'Your account',
    person: 'Maya Patel',
    role: 'Customer',
    tone: 'site-tone-ember',
    pinsLabel: 'Workspaces',
    pins: [
      { id: 'pin-studio', label: 'Studio team', view: 'plan', color: 3 },
      { id: 'pin-personal', label: 'Personal', view: 'settings', color: 2 },
    ],
    summary: { label: 'Storage', value: '34 GB', note: 'of 50 GB', done: 7, of: 10 },
    views: [
      { id: 'plan', label: 'Plan', icon: 'billing', blocks: ['pricing-picker'], width: 'max-w-5xl' },
      { id: 'settings', label: 'Settings', icon: 'settings', blocks: ['settings-sections'], width: 'max-w-3xl' },
      { id: 'sign-in', label: 'Sign-in page', icon: 'security', blocks: ['auth-screens'], width: 'max-w-md' },
    ],
  },
];

interface Visit {
  readonly id: string;
  readonly patient: string;
  readonly reason: string;
  readonly time: string;
  readonly minutes: number;
  readonly status: 'Confirmed' | 'Waiting' | 'Cancelled';
}

const VISITS: readonly Visit[] = [
  { id: 'v1', patient: 'Omar Haddad', reason: 'First visit', time: '09:00', minutes: 45, status: 'Confirmed' },
  { id: 'v2', patient: 'Elena Rossi', reason: 'Blood test', time: '09:45', minutes: 15, status: 'Confirmed' },
  { id: 'v3', patient: 'Jonas Weber', reason: 'Follow-up', time: '10:15', minutes: 20, status: 'Waiting' },
  { id: 'v4', patient: 'Priya Nair', reason: 'Vaccination', time: '11:00', minutes: 15, status: 'Confirmed' },
  { id: 'v5', patient: 'Sara Lindqvist', reason: 'Follow-up', time: '11:30', minutes: 20, status: 'Cancelled' },
  { id: 'v6', patient: 'Daniel Okafor', reason: 'Yearly check', time: '13:00', minutes: 40, status: 'Waiting' },
  { id: 'v7', patient: 'Mei Tanaka', reason: 'First visit', time: '14:00', minutes: 45, status: 'Confirmed' },
];
const VISIT_TONES = { Confirmed: 'success', Waiting: 'warning', Cancelled: 'danger' } as const;
const VISIT_COLUMNS: readonly DataTableColumn<Visit>[] = [
  { id: 'patient', label: 'Patient', accessor: (row) => row.patient, subtext: (row) => row.reason, sortable: true },
  { id: 'time', label: 'Time', accessor: (row) => row.time, sortable: true },
  { id: 'status', label: 'Status', accessor: (row) => row.status, kind: 'badge', badgeTone: (row) => VISIT_TONES[row.status] },
  { id: 'minutes', label: 'Minutes', accessor: (row) => row.minutes, kind: 'number', sortable: true },
];
const VISIT_FILTERS: readonly DataTableFilter<Visit>[] = [
  {
    id: 'status',
    label: 'Status',
    accessor: (row) => row.status,
    options: ['Confirmed', 'Waiting', 'Cancelled'].map((value) => ({ value, label: value })),
  },
];

const BOOKING_STEPS: readonly MultiStepConfig[] = [
  {
    id: 'visit',
    title: 'Visit',
    description: 'What is the appointment for?',
    fields: [
      { id: 'patient', label: 'Patient name', type: 'text', placeholder: 'Omar Haddad', required: true },
      {
        id: 'reason',
        label: 'Reason',
        type: 'select',
        required: true,
        options: ['First visit', 'Follow-up', 'Blood test', 'Vaccination'].map((value) => ({ value, label: value })),
      },
    ],
  },
  {
    id: 'contact',
    title: 'Contact',
    description: 'Where should we send the confirmation?',
    fields: [
      { id: 'email', label: 'Email', type: 'email', placeholder: 'omar@example.com', required: true },
      { id: 'remind', label: 'Send a reminder the day before', type: 'checkbox' },
    ],
  },
];

const day = (date: number) => new Date(2026, 11, date);
const CLOSED_PRESETS: readonly DateRangePreset[] = [
  { id: 'holidays', label: 'Holidays', resolve: () => ({ start: day(24), end: day(26) }) },
  { id: 'training', label: 'Training days', resolve: () => ({ start: day(10), end: day(11) }) },
];

const SPRINT: StatItem[] = [
  { id: 'done', label: 'Cards done', icon: 'lucideCircleCheck', value: 38, delta: 0.152, note: 'from last sprint', featured: true, color: 2, trend: [12, 14, 13, 17, 19, 18, 22, 21, 25, 24, 29, 27, 31, 30, 34, 33, 38] },
  { id: 'open', label: 'In progress', icon: 'lucideFolderKanban', value: 12, delta: -0.077, lowerIsBetter: true, note: 'from last week', chart: 'bars', color: 3, trend: [19, 18, 17, 19, 18, 16, 15, 17, 16, 15, 16, 14, 15, 13, 14, 13, 12] },
  { id: 'days', label: 'Days to finish a card', icon: 'lucideClock', value: 3.4, fractionDigits: 1, delta: -0.105, lowerIsBetter: true, note: 'from last sprint', chart: 'bars', color: 2, trend: [4.9, 4.8, 4.6, 4.7, 4.4, 4.5, 4.3, 4.5, 4.2, 4.1, 4.2, 3.9, 4, 3.8, 3.6, 3.7, 3.4] },
  { id: 'seats', label: 'Seats used', icon: 'lucideUsers', value: 4, note: 'of 5 seats', limit: 5 },
];

/** One window with a whole app in it, made from blocks. Every item of its sidebar opens a working screen. */
@Component({
  selector: 'app-live-apps',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideIcons({ lucideCircleCheck, lucideClock, lucideFolderKanban, lucideUsers })],
  imports: [ArcDataTable, ArcSidebarNav, ArcStatsOverview, BlockPreview, HlmBadgeImports, DemoDateRangePicker, DemoMultiStepForm, InstallCommand, RouterLink, TierBadge],
  host: { class: 'block min-w-0' },
  template: `
    <div class="site-bezel">
      <div class="overflow-hidden rounded-xl border border-border bg-card">
      <!-- Integrated workbench bar: app tabs left, current screen breadcrumb right. -->
      <div class="flex items-center justify-between gap-4 border-b border-border bg-muted/50 px-3 sm:px-4">
        <ul class="site-tabs flex min-w-0 overflow-x-auto" aria-label="Kinds of apps">
          @for (sample of apps; track sample.id) {
            <li class="shrink-0">
              <button
                type="button"
                class="relative flex h-11 cursor-pointer items-center px-3 text-sm font-medium whitespace-nowrap text-muted-foreground outline-none transition-colors duration-(--duration-fast) after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:scale-x-0 after:bg-(--site-cobalt) after:transition-transform after:duration-(--duration-base) after:ease-standard hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-pressed:text-foreground aria-pressed:after:scale-x-100 pointer-coarse:min-h-11"
                aria-controls="live-app"
                [attr.aria-pressed]="sample === app()"
                (click)="choose(sample, $event)"
              >
                {{ sample.label }}
              </button>
            </li>
          }
        </ul>
        <p class="hidden shrink-0 items-center gap-1.5 text-sm text-muted-foreground md:flex" aria-hidden="true">
          <span class="font-medium text-foreground">{{ app().brand }}</span>
          <span class="text-outline">/</span>
          <span>{{ view().label }}</span>
        </p>
      </div>

      <!-- One height for every app and screen, so the page below never moves. -->
      <div id="live-app" class="site-window site-scene flex h-156 flex-col overflow-hidden bg-background md:flex-row lg:h-160.5" [class]="app().tone">
        <arc-sidebar-nav
          class="shrink-0 max-md:px-3 max-md:pt-3"
          [flush]="true"
          [collapsible]="false"
          [brandName]="app().brand"
          [brandSubtitle]="app().subtitle"
          [groups]="nav()"
          [footerTitle]="app().person"
          [footerSubtitle]="app().role"
          [activeId]="view().id"
          [searchable]="true"
          searchPlaceholder="Search the menu"
          (activeIdChange)="open($event)"
        >
          <ng-template #summary>
            @let card = app().summary;
            <div class="rounded-lg border border-border bg-background p-3 max-md:hidden">
              <div class="flex items-center justify-between gap-2">
                <p class="truncate text-sm text-muted-foreground">{{ card.label }}</p>
                <span hlmBadge shape="rounded" variant="secondary" class="tabular-nums">{{ percent(card.done, card.of) }}%</span>
              </div>
              <p class="mt-1.5 flex items-baseline gap-1.5">
                <span class="text-title font-semibold tabular-nums">{{ card.value }}</span>
                <span class="truncate text-sm text-muted-foreground">{{ card.note }}</span>
              </p>
              <div class="mt-2.5 flex gap-0.5" aria-hidden="true">
                @for (part of steps(card.of * 2); track part) {
                  <span class="h-3 flex-1 rounded-full" [class]="part < card.done * 2 ? 'bg-primary' : 'bg-accent'"></span>
                }
              </div>
            </div>
          </ng-template>
        </arc-sidebar-nav>
        <div #screen class="min-h-0 min-w-0 flex-1 overflow-auto p-3 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:p-4" tabindex="0" role="region" [attr.aria-label]="app().brand + ', ' + view().label">
          @defer (on viewport; hydrate on viewport) {
            <!-- A new element for each screen, so it fades in and starts at the top. -->
            @for (shown of [view()]; track shown) {
              <div class="site-appear mx-auto" [class]="shown.width ?? ''">
                @switch (shown.id) {
                  @case ('overview') {
                    <div class="grid min-w-0 gap-4">
                      <arc-stats-overview title="Sprint 14" description="How the team is doing." appearance="cards" [stats]="sprint" />
                      <app-block-preview slug="area-chart-card" />
                    </div>
                  }
                  @case ('board') {
                    <!-- The board takes the whole width: a narrow column squeezes its cards. -->
                    <div class="grid min-w-0 gap-4">
                      <app-block-preview slug="kanban-board" />
                      <app-block-preview slug="team-members" />
                    </div>
                  }
                  @case ('visits') {
                    <arc-data-table
                      title="Appointments"
                      description="Monday 21 December"
                      searchPlaceholder="Search patients"
                      emptyDescription="No appointment matches. Try another name or status."
                      [rows]="visits"
                      [columns]="visitColumns"
                      [trackBy]="visitId"
                      [filters]="visitFilters"
                    />
                  }
                  @case ('book') {
                    <app-demo-multi-step-form title="New appointment" description="Two short steps." submitLabel="Book appointment" [steps]="bookingSteps" />
                  }
                  @case ('closed') {
                    <app-demo-date-range-picker title="Closed days" description="Nobody can book on the days you choose." [presets]="closedPresets" />
                  }
                  @case ('ideas') {
                    <app-block-preview slug="suggested-prompts" />
                  }
                  @default {
                    <app-block-preview [slug]="shown.blocks[0]" />
                  }
                }
              </div>
            }
          } @placeholder {
            <div class="h-full"></div>
          }
        </div>
      </div>

      <!-- Integrated provenance footer: clickable block links left, copyable CLI command right. -->
      <div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-border bg-card px-4 py-3 text-sm">
        <div class="flex flex-wrap items-center gap-x-4 gap-y-2" aria-live="polite">
          <p class="text-muted-foreground">Blocks on this screen</p>
          <ul class="flex flex-wrap items-center gap-x-4 gap-y-2">
            @for (item of parts(); track item.name) {
              <li class="flex items-center gap-2">
                <a [routerLink]="path(item)" class="site-link">{{ item.title }}</a>
                @if (item.tier === 'pro') {
                  <app-tier-badge [tier]="item.tier" />
                }
              </li>
            }
          </ul>
        </div>
        <app-install-command [command]="installCommand()" />
      </div>
      </div>
    </div>
  `,
})
export class LiveApps {
  protected readonly apps = APPS;
  protected readonly app = signal<SampleApp>(APPS[0]);
  protected readonly view = linkedSignal<AppView>(() => this.app().views[0]);
  protected readonly nav = computed<readonly SidebarNavGroup[]>(() => [
    { id: this.app().id, items: this.app().views.map(({ id, label, icon, count }) => ({ id, label, icon, badge: count })) },
    { id: `${this.app().id}-pins`, label: this.app().pinsLabel, items: this.app().pins.map(({ id, label, color }) => ({ id, label, color })) },
  ]);
  protected readonly parts = computed(() =>
    ['sidebar-nav', ...this.view().blocks].flatMap((name) => findItem(name) ?? []),
  );
  protected readonly installCommand = computed(() => {
    const freeBlock = this.parts().find((item) => item.tier === 'free' && item.name !== 'sidebar-nav') ?? this.parts()[0];
    return `npx arc-ng add ${freeBlock?.name ?? 'sidebar-nav'}`;
  });
  protected readonly path = itemPath;

  protected readonly sprint = SPRINT;
  protected readonly visits = VISITS;
  protected readonly visitColumns = VISIT_COLUMNS;
  protected readonly visitFilters = VISIT_FILTERS;
  protected readonly visitId = (visit: Visit) => visit.id;
  protected readonly bookingSteps = BOOKING_STEPS;
  protected readonly closedPresets = CLOSED_PRESETS;

  protected percent(done: number, total: number): number {
    return total > 0 ? Math.round((done / total) * 100) : 0;
  }

  protected steps(count: number): readonly number[] {
    return Array.from({ length: count }, (_, index) => index);
  }

  protected open(id: string | undefined): void {
    const pin = this.app().pins.find((item) => item.id === id);
    const view = this.app().views.find((item) => item.id === (pin?.view ?? id));
    if (view) this.view.set(view);
  }

  protected choose(sample: SampleApp, event: Event): void {
    this.app.set(sample);
    // On narrow screens the row scrolls sideways; center the chosen tab in both LTR and RTL.
    const tab = (event.currentTarget as HTMLElement).parentElement;
    if (!tab?.scrollIntoView) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    tab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: still ? 'auto' : 'smooth' });
  }
}
