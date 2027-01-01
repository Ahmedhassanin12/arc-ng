import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ArcDiffText,
  ArcRangeHistogram,
  ArcSegmented,
  HlmAvatarImports,
  HlmBadgeImports,
  HlmButtonImports,
  HlmCalendarImports,
  HlmCardImports,
  HlmCheckboxImports,
  HlmLabelImports,
  HlmSliderImports,
  HlmSwitchImports,
} from '@arc-ng/ui';
import { BlockPreview } from '../block-preview';
import { SITE_TEMPLATES } from '../generated/site/catalog';
import { TemplateThumb } from '../shared/template-thumb';
import { TierBadge } from '../shared/tier-badge';
import { SITE_COUNTS } from '../site-data';

type LibraryTab = 'components' | 'blocks' | 'templates';

interface LibraryTabMeta {
  readonly id: LibraryTab;
  readonly label: string;
  readonly count: number;
  readonly href: string;
  readonly action: string;
}

const PACKING = ['Passport', 'Rain jacket', 'Phone charger'];

/** Interactive explorer switching in-place across components, blocks, and full app templates. */
@Component({
  selector: 'app-library-stages',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ArcDiffText,
    ArcRangeHistogram,
    ArcSegmented,
    BlockPreview,
    HlmAvatarImports,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCalendarImports,
    HlmCardImports,
    HlmCheckboxImports,
    HlmLabelImports,
    HlmSliderImports,
    HlmSwitchImports,
    RouterLink,
    TemplateThumb,
    TierBadge,
  ],
  host: { class: 'block min-w-0' },
  template: `
    <div class="site-bezel">
      <div class="overflow-hidden rounded-xl border border-border bg-card">
      <!-- Explorer toolbar: category switcher left, direct browse link right. -->
      <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border bg-muted/50 px-3 py-2 sm:px-4">
        <div role="tablist" aria-label="Library tiers" class="site-tabs flex min-w-0 items-center gap-1 overflow-x-auto">
          @for (tab of tabs; track tab.id) {
            <button
              [id]="'library-tab-' + tab.id"
              type="button"
              role="tab"
              [attr.tabindex]="active() === tab.id ? 0 : -1"
              [attr.aria-selected]="active() === tab.id"
              [attr.aria-controls]="'library-panel-' + tab.id"
              class="flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-md border border-transparent px-3 text-sm font-medium whitespace-nowrap text-muted-foreground outline-none transition-colors duration-(--duration-fast) hover:bg-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-selected:border-(--site-cobalt-border) aria-selected:bg-card aria-selected:text-foreground aria-selected:shadow-panel pointer-coarse:min-h-11"
              (click)="active.set(tab.id)"
              (keydown)="onTabKey($event, tab.id)"
            >
              <span>{{ tab.label }}</span>
              <span
                class="rounded-sm px-1.5 py-0.5 text-xs tabular-nums"
                [class]="active() === tab.id ? 'bg-(--site-cobalt-soft) text-(--site-cobalt-text)' : 'text-muted-foreground'"
              >{{ tab.count }}</span>
            </button>
          }
        </div>
        <a [routerLink]="currentTab().href" class="site-link shrink-0 px-1 text-sm font-medium text-foreground">
          {{ currentTab().action }}
        </a>
      </div>

      <!-- Stacking all three panels in one grid cell locks height to the tallest panel (zero CLS) and preserves user state across switches. -->
      <div class="site-scene grid bg-muted/40 p-4 sm:p-6 lg:p-8">
        <div
          id="library-panel-components"
          role="tabpanel"
          aria-labelledby="library-tab-components"
          [attr.inert]="active() !== 'components' ? '' : null"
          [class]="panelClass(active() === 'components')"
          class="mx-auto grid w-full max-w-5xl items-center justify-center gap-5 md:grid-cols-2 lg:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)]"
        >
          <hlm-calendar-range
            class="justify-self-center rounded-lg border border-border bg-card shadow-panel max-md:order-2"
            [startDate]="start()"
            (startDateChange)="start.set($event)"
            [endDate]="end()"
            (endDateChange)="end.set($event)"
          />
          <section hlmCard size="sm" class="shadow-panel max-md:order-1">
            <div hlmCardHeader>
              <h3 hlmCardTitle>Trip to Lisbon</h3>
              <p hlmCardDescription>Four friends, one plan.</p>
            </div>
            <div hlmCardContent class="grid gap-5">
              <arc-segmented [options]="ways" [(value)]="way" label="How you travel" />
              <div class="grid gap-3 text-sm">
                <div class="flex justify-between">
                  <span id="trip-budget" class="font-medium">Budget for each</span>
                  <span class="text-muted-foreground tabular-nums">\${{ budget()[0] }} to \${{ budget()[1] }}</span>
                </div>
                <hlm-slider [value]="budget()" (valueChange)="budget.set($event)" [min]="0" [max]="1000" [step]="50" aria-labelledby="trip-budget" />
              </div>
              <div class="flex items-center justify-between gap-4">
                <label hlmLabel for="trip-alerts">Tell me when prices drop</label>
                <hlm-switch inputId="trip-alerts" [checked]="alerts()" (checkedChange)="alerts.set($event)" />
              </div>
              <button hlmBtn type="button" [attr.aria-pressed]="saved()" (click)="saved.set(!saved())">{{ saved() ? 'Trip saved' : 'Save trip' }}</button>
            </div>
          </section>
          <section hlmCard size="sm" class="shadow-panel max-md:order-3 md:max-lg:col-span-2">
            <div hlmCardHeader>
              <h3 hlmCardTitle>Packing list</h3>
              <p hlmCardDescription>{{ packed().length }} of {{ packing.length }} packed</p>
            </div>
            <div hlmCardContent class="grid gap-4">
              @for (item of packing; track item) {
                <label class="flex cursor-pointer items-center gap-3 text-sm">
                  <hlm-checkbox [checked]="packed().includes(item)" (checkedChange)="pack(item, $event)" />
                  {{ item }}
                </label>
              }
              <div class="flex items-center justify-between gap-3 border-t border-border pt-4">
                <span class="flex -space-x-1">
                  @for (person of ['MP', 'LC', 'HB', 'DK']; track person) {
                    <hlm-avatar size="sm" class="ring-2 ring-card"><span hlmAvatarFallback>{{ person }}</span></hlm-avatar>
                  }
                </span>
                <span hlmBadge>4 going</span>
              </div>
            </div>
          </section>

          <div class="grid gap-4 md:col-span-2 lg:col-span-3 lg:grid-cols-2">
            <arc-range-histogram
              label="Nightly stay distribution"
              prefix="$"
              [bins]="stayBins"
              [min]="0"
              [max]="400"
              [step]="20"
              [(value)]="stayRange"
            />
            <arc-diff-text
              before="Write consistent Angular UI markup by hand for every screen."
              after="Install tested Angular 22 components and keep the source."
              [showSummary]="true"
            />
          </div>
        </div>

        <div
          id="library-panel-blocks"
          role="tabpanel"
          aria-labelledby="library-tab-blocks"
          [attr.inert]="active() !== 'blocks' ? '' : null"
          [class]="panelClass(active() === 'blocks')"
          class="mx-auto grid w-full max-w-6xl items-stretch gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]"
        >
          <article class="flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-card shadow-panel">
            <div class="flex flex-1 items-center p-4 sm:p-5">
              <app-block-preview slug="area-chart-card" class="block w-full min-w-0" />
            </div>
            <div class="flex items-center justify-between gap-3 border-t border-border px-4 py-3 text-sm">
              <span class="flex items-center gap-2 font-medium">Area chart card <app-tier-badge tier="free" /></span>
              <a routerLink="/blocks/area-chart-card" class="site-link text-muted-foreground hover:text-foreground">View block</a>
            </div>
          </article>

          <article class="flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-card shadow-panel">
            <div class="flex flex-1 flex-col justify-center gap-3 p-4 sm:p-6">
              <div class="space-y-1">
                <p class="text-sm font-medium">Ask your workspace</p>
                <p class="text-sm text-muted-foreground">Try switching models, toggling tools, or sending a prompt with an attached CSV.</p>
              </div>
              <app-block-preview slug="prompt-input" class="block w-full min-w-0" />
            </div>
            <div class="flex items-center justify-between gap-3 border-t border-border px-4 py-3 text-sm">
              <span class="flex items-center gap-2 font-medium">Prompt input <app-tier-badge tier="free" /></span>
              <a routerLink="/blocks/prompt-input" class="site-link text-muted-foreground hover:text-foreground">View block</a>
            </div>
          </article>
        </div>

        <div
          id="library-panel-templates"
          role="tabpanel"
          aria-labelledby="library-tab-templates"
          [attr.inert]="active() !== 'templates' ? '' : null"
          [class]="panelClass(active() === 'templates')"
          class="mx-auto grid w-full max-w-6xl content-center gap-5 md:grid-cols-3"
        >
          @for (template of templates; track template.name) {
            <a
              [routerLink]="'/templates/' + template.name"
              class="group flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-card shadow-panel outline-none transition-colors duration-(--duration-fast) hover:border-input focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div class="overflow-hidden border-b border-border bg-background">
                <app-template-thumb [name]="template.name" />
              </div>
              <div class="flex flex-1 flex-col gap-1.5 p-4">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-base font-semibold text-foreground">{{ template.title }}</span>
                  <app-tier-badge tier="pro" />
                </div>
                <p class="text-sm/6 text-muted-foreground">{{ template.description }}</p>
              </div>
            </a>
          }
        </div>
      </div>

      <!-- Persistent tier summary panel with hairline dividers (always keeps every route discoverable). -->
      <div class="grid divide-y divide-border border-t border-border bg-card md:grid-cols-3 md:divide-x md:divide-y-0">
        <div class="flex flex-col justify-between gap-4 p-5 sm:p-6">
          <div>
            <h3 class="flex items-center gap-2.5 text-base font-semibold">Components <app-tier-badge tier="free" /></h3>
            <p class="mt-1.5 text-sm/6 text-muted-foreground">{{ counts.components }} small parts, from buttons to calendars. All free and MIT licensed.</p>
          </div>
          <div>
            <a routerLink="/components" class="site-link text-sm font-medium text-foreground">Browse components</a>
          </div>
        </div>

        <div class="flex flex-col justify-between gap-4 p-5 sm:p-6">
          <div>
            <h3 class="flex items-center gap-2.5 text-base font-semibold">Blocks</h3>
            <p class="mt-1.5 text-sm/6 text-muted-foreground">{{ counts.blocks }} finished app sections, including charts, tables, and AI flows. {{ counts.freeBlocks }} are free.</p>
          </div>
          <div>
            <a routerLink="/blocks" class="site-link text-sm font-medium text-foreground">Browse blocks</a>
          </div>
        </div>

        <div class="flex flex-col justify-between gap-4 p-5 sm:p-6">
          <div>
            <h3 class="flex items-center gap-2.5 text-base font-semibold">Whole apps <app-tier-badge tier="pro" /></h3>
            <p class="mt-1.5 text-sm/6 text-muted-foreground">{{ counts.templates }} full templates and {{ counts.proBlocks }} Pro blocks in development. Try live demos now.</p>
          </div>
          <div class="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a routerLink="/templates" class="site-link text-sm font-medium text-foreground">See templates</a>
            <a routerLink="/pro" class="site-link text-sm font-medium text-foreground">Request early access</a>
          </div>
        </div>
      </div>
      </div>
    </div>
  `,
})
export class LibraryStages {
  protected readonly counts = SITE_COUNTS;
  protected readonly templates = SITE_TEMPLATES;
  protected readonly tabs: readonly LibraryTabMeta[] = [
    { id: 'components', label: 'Components', count: SITE_COUNTS.components, href: '/components', action: 'All components' },
    { id: 'blocks', label: 'Blocks', count: SITE_COUNTS.blocks, href: '/blocks', action: 'All blocks' },
    { id: 'templates', label: 'Whole apps', count: SITE_COUNTS.templates, href: '/templates', action: 'All templates' },
  ];
  protected readonly active = signal<LibraryTab>('components');
  protected readonly currentTab = computed(() => this.tabs.find((tab) => tab.id === this.active()) ?? this.tabs[0]);

  protected readonly start = signal<Date | undefined>(new Date(2027, 4, 11));
  protected readonly end = signal<Date | undefined>(new Date(2027, 4, 15));
  protected readonly ways = [
    { value: 'train' as const, label: 'Train' },
    { value: 'plane' as const, label: 'Plane' },
    { value: 'car' as const, label: 'Car' },
  ];
  protected readonly way = signal<'train' | 'plane' | 'car' | undefined>('train');
  protected readonly budget = signal([250, 700]);
  protected readonly alerts = signal(true);
  protected readonly saved = signal(false);
  protected readonly packing = PACKING;
  protected readonly packed = signal<readonly string[]>(PACKING.slice(0, 2));
  protected readonly stayBins = [3, 6, 12, 19, 28, 32, 26, 18, 12, 8, 5, 3];
  protected readonly stayRange = signal<readonly [number, number]>([80, 260]);

  protected panelClass(visible: boolean): string {
    return visible
      ? 'col-start-1 row-start-1 opacity-100 transition-opacity duration-(--duration-base) ease-standard'
      : 'col-start-1 row-start-1 invisible pointer-events-none opacity-0 transition-opacity duration-(--duration-base) ease-standard';
  }

  protected onTabKey(event: KeyboardEvent, current: LibraryTab): void {
    const target = event.currentTarget as HTMLElement;
    const isRtl = typeof getComputedStyle === 'function' && getComputedStyle(target).direction === 'rtl';
    const order = this.tabs.map((tab) => tab.id);
    const index = order.indexOf(current);
    let next = -1;
    if (event.key === 'ArrowRight') next = (index + (isRtl ? -1 : 1) + order.length) % order.length;
    else if (event.key === 'ArrowLeft') next = (index + (isRtl ? 1 : -1) + order.length) % order.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = order.length - 1;
    if (next < 0) return;
    event.preventDefault();
    const id = order[next];
    this.active.set(id);
    const tablist = target.closest('[role="tablist"]');
    (tablist?.querySelector(`#library-tab-${id}`) as HTMLElement | null)?.focus();
  }

  protected pack(item: string, packed: boolean): void {
    this.packed.update((list) => (packed ? [...list, item] : list.filter((other) => other !== item)));
  }
}
