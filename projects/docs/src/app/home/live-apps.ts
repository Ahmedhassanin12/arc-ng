import { ChangeDetectionStrategy, Component, computed, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArcSidebarNav, type SidebarNavGroup } from '@arc-ng/blocks';
import { BlockPreview } from '../block-preview';
import { DemoDataTable, type DataTableColumn, type DataTableFilter } from '../demos/demo-data-table';
import { DemoDateRangePicker, type DateRangePreset } from '../demos/demo-date-range-picker';
import { DemoMultiStepForm, type MultiStepConfig } from '../demos/demo-multi-step-form';
import { InstallCommand } from '../shared/install-command';
import { TierBadge } from '../shared/tier-badge';
import { findItem, itemPath } from '../site-data';

interface AppView {
  readonly id: string;
  readonly label: string;
  /** Icon name of the sidebar. */
  readonly icon: string;
  /** Blocks on the screen, the sidebar left out. */
  readonly blocks: readonly string[];
  /** Widest the content gets. */
  readonly width?: string;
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
    views: [
      { id: 'board', label: 'Roadmap', icon: 'projects', blocks: ['kanban-board', 'team-members', 'chat-panel'] },
      { id: 'files', label: 'Files', icon: 'docs', blocks: ['file-upload'], width: 'max-w-2xl' },
      { id: 'activity', label: 'Activity', icon: 'inbox', blocks: ['activity-feed'], width: 'max-w-2xl' },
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
    views: [
      { id: 'visits', label: 'Appointments', icon: 'dashboard', blocks: ['data-table'] },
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

/** One window with a whole app in it, made from blocks. Every item of its sidebar opens a working screen. */
@Component({
  selector: 'app-live-apps',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcSidebarNav, BlockPreview, DemoDataTable, DemoDateRangePicker, DemoMultiStepForm, InstallCommand, RouterLink, TierBadge],
  host: { class: 'block min-w-0' },
  template: `
    <ul class="site-tabs -mx-3 flex overflow-x-auto" aria-label="Kinds of apps">
      @for (sample of apps; track sample.id) {
        <li class="shrink-0">
          <button
            type="button"
            class="relative flex cursor-pointer items-center px-3 pt-2 pb-3 text-base font-medium whitespace-nowrap text-muted-foreground outline-none transition-colors duration-(--duration-fast) after:absolute after:inset-x-3 after:bottom-1 after:h-0.5 after:scale-x-0 after:bg-primary after:transition-transform after:duration-(--duration-slow) after:ease-standard hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-pressed:text-foreground aria-pressed:after:scale-x-100 pointer-coarse:min-h-11"
            aria-controls="live-app"
            [attr.aria-pressed]="sample === app()"
            (click)="choose(sample, $event)"
          >
            {{ sample.label }}
          </button>
        </li>
      }
    </ul>

    <!-- One height for every app and screen, so the page below never moves. -->
    <div id="live-app" class="site-window site-scene mt-2 flex h-156 flex-col overflow-hidden rounded-xl border border-border bg-background shadow-panel md:flex-row lg:h-160.5" [class]="app().tone">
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
        (activeIdChange)="open($event)"
      />
      <div #screen class="min-h-0 min-w-0 flex-1 overflow-auto p-3 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:p-4" tabindex="0" role="region" [attr.aria-label]="app().brand + ', ' + view().label">
        @defer (on viewport; hydrate on viewport) {
          <!-- A new element for each screen, so it fades in and starts at the top. -->
          @for (shown of [view()]; track shown) {
            <div class="site-appear mx-auto" [class]="shown.width ?? ''">
              @switch (shown.id) {
                @case ('board') {
                  <div class="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_19.5rem]">
                    <div class="grid min-w-0 gap-4">
                      <app-block-preview slug="kanban-board" />
                      <app-block-preview slug="team-members" />
                    </div>
                    <app-block-preview slug="chat-panel" class="max-xl:hidden xl:sticky xl:top-0" />
                  </div>
                }
                @case ('visits') {
                  <app-demo-data-table
                    title="Appointments"
                    description="Monday 21 December"
                    searchPlaceholder="Search patients"
                    emptyDescription="No appointment matches. Try another name or status."
                    [rows]="visits"
                    [columns]="visitColumns"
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

    <div class="mt-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 text-sm">
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2" aria-live="polite">
        <p class="text-muted-foreground">Blocks on this screen</p>
        <ul class="flex flex-wrap items-center gap-x-4 gap-y-2">
          @for (item of parts(); track item.name) {
            <li class="flex items-center gap-2" [class.max-xl:hidden]="view().id === 'board' && item.name === 'chat-panel'">
              <a [routerLink]="path(item)" class="site-link">{{ item.title }}</a>
              @if (item.tier === 'pro') {
                <app-tier-badge [tier]="item.tier" />
              }
            </li>
          }
        </ul>
      </div>
      <app-install-command command="npx arc-ng add sidebar-nav" />
    </div>
  `,
})
export class LiveApps {
  protected readonly apps = APPS;
  protected readonly app = signal<SampleApp>(APPS[0]);
  protected readonly view = linkedSignal<AppView>(() => this.app().views[0]);
  protected readonly nav = computed<readonly SidebarNavGroup[]>(() => [
    { id: this.app().id, items: this.app().views.map(({ id, label, icon }) => ({ id, label, icon })) },
  ]);
  protected readonly parts = computed(() =>
    ['sidebar-nav', ...this.view().blocks].flatMap((name) => findItem(name) ?? []),
  );
  protected readonly path = itemPath;

  protected readonly visits = VISITS;
  protected readonly visitColumns = VISIT_COLUMNS;
  protected readonly visitFilters = VISIT_FILTERS;
  protected readonly bookingSteps = BOOKING_STEPS;
  protected readonly closedPresets = CLOSED_PRESETS;

  protected open(id: string | undefined): void {
    const view = this.app().views.find((item) => item.id === id);
    if (view) this.view.set(view);
  }

  protected choose(sample: SampleApp, event: Event): void {
    this.app.set(sample);
    // On phones the row scrolls sideways, and the chosen tab comes to the middle of it.
    const tab = (event.currentTarget as HTMLElement).parentElement;
    const row = tab?.parentElement;
    if (!tab || !row?.scrollTo) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' });
  }
}
