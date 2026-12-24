import { Dir } from '@angular/cdk/bidi';
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, effect, inject, signal, viewChildren } from '@angular/core';
import { ArcActivityFeed, ArcStatsOverview, type ActivityItem, type StatItem } from '@arc-ng/blocks';
import { ArcSegmented, HlmBadgeImports, HlmButtonImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck, lucideRotateCcw } from '@ng-icons/lucide';
import { ArabicText } from '../shared/arabic/arabic-text';
import { DemoAreaChartCard, type AreaChartSeries } from '../demos/demo-area-chart-card';
import { ThemeService } from '../theme.service';

type Period = '30d' | '90d' | '12m';

/** What `arc-ng add` copies for each block. A test compares the numbers with the registry. */
export const BUILD_STEPS = [
  { block: 'stats-overview', components: 5, pro: false },
  { block: 'area-chart-card', components: 4, pro: true },
  { block: 'activity-feed', components: 6, pro: false },
] as const;

const STATS: Readonly<Record<Period, StatItem[]>> = {
  '30d': [
    { id: 'mrr', label: 'Recurring revenue', value: 48_210, format: 'currency', delta: 0.126, trend: [41, 41.6, 42.8, 43.1, 44.9, 46.2, 48.2] },
    { id: 'customers', label: 'Active customers', value: 1293, delta: 0.072, trend: [1206, 1214, 1231, 1240, 1262, 1277, 1293] },
    { id: 'retention', label: 'Net retention', value: 1.18, format: 'percent', delta: 0.031, trend: [114, 114.6, 115, 116.2, 116.8, 117.1, 118] },
    { id: 'churn', label: 'Churn', value: 0.021, format: 'percent', delta: -0.004, lowerIsBetter: true, trend: [2.5, 2.4, 2.45, 2.3, 2.2, 2.2, 2.1] },
  ],
  '90d': [
    { id: 'mrr', label: 'Recurring revenue', value: 48_210, format: 'currency', delta: 0.284, trend: [37.5, 38.9, 40.2, 42.8, 44.1, 46.2, 48.2] },
    { id: 'customers', label: 'Active customers', value: 1293, delta: 0.161, trend: [1114, 1140, 1171, 1206, 1231, 1262, 1293] },
    { id: 'retention', label: 'Net retention', value: 1.16, format: 'percent', delta: 0.042, trend: [111, 112, 113, 113.8, 114.6, 115.2, 116] },
    { id: 'churn', label: 'Churn', value: 0.024, format: 'percent', delta: -0.006, lowerIsBetter: true, trend: [3, 2.9, 2.8, 2.7, 2.6, 2.5, 2.4] },
  ],
  '12m': [
    { id: 'mrr', label: 'Recurring revenue', value: 48_210, format: 'currency', delta: 0.914, trend: [25.2, 28.4, 31, 34.6, 38.9, 42.8, 48.2] },
    { id: 'customers', label: 'Active customers', value: 1293, delta: 0.635, trend: [791, 868, 940, 1031, 1114, 1206, 1293] },
    { id: 'retention', label: 'Net retention', value: 1.12, format: 'percent', delta: 0.058, trend: [106, 107, 108.2, 109, 110.4, 111.1, 112] },
    { id: 'churn', label: 'Churn', value: 0.029, format: 'percent', delta: 0.003, lowerIsBetter: true, trend: [2.6, 2.6, 2.7, 2.9, 2.8, 2.8, 2.9] },
  ],
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const line = (id: string, label: string, tone: AreaChartSeries['tone'], values: readonly number[]): AreaChartSeries => ({
  id,
  label,
  tone,
  points: values.map((value, i) => ({ label: MONTHS[i], value })),
});
const SERIES: readonly AreaChartSeries[] = [
  line('actual', 'Actual', 'chart-1', [25_190, 26_400, 27_950, 28_600, 30_700, 32_100, 34_850, 36_200, 38_900, 41_050, 43_100, 48_210]),
  line('target', 'Target', 'chart-past', [25_000, 26_200, 27_400, 28_700, 30_000, 31_300, 32_600, 33_900, 35_200, 36_500, 37_800, 39_100]),
];

const ACTIVITY: readonly ActivityItem[] = [
  { id: '1', actor: 'Maya Patel', actorInitials: 'MP', action: 'upgraded', target: 'Cobalt Analytics', detail: 'Enterprise, 31 more seats', timestamp: '6m ago', category: 'billing', tone: 'success' },
  { id: '2', actor: 'Liam Chen', actorInitials: 'LC', action: 'resent', target: 'invoice 4082', detail: 'Paperplane Studio, 9 days late', timestamp: '38m ago', category: 'billing', tone: 'warning' },
  { id: '3', actor: 'Hannah Brooks', actorInitials: 'HB', action: 'started a trial for', target: 'Verdant Bio', detail: '8 seats until 4 January', timestamp: '2h ago', category: 'sales' },
];

/**
 * A dashboard that three commands build in front of you. The commands and blocks arrive with a CSS
 * animation, so it runs before the page's code has loaded and needs none of it.
 */
@Component({
  selector: 'app-build-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcActivityFeed, ArcSegmented, ArcStatsOverview, DemoAreaChartCard, Dir, HlmBadgeImports, HlmButtonImports, NgIcon],
  providers: [provideIcons({ lucideCheck, lucideRotateCcw })],
  host: { class: 'block' },
  styles: `
    [data-build] {
      animation: arrive var(--build, 420ms) var(--ease-standard) backwards;
      animation-delay: calc(var(--step) * 380ms + 150ms);
    }
    [data-build='command'] {
      --build: 180ms;
      animation-delay: calc(var(--step) * 380ms);
    }
    /* Below the first screen it waits for the visitor. */
    :host(.waiting) [data-build] { animation-play-state: paused; }
    @keyframes arrive {
      from { opacity: 0; translate: 0 10px; }
    }
    @media (prefers-reduced-motion: reduce) {
      [data-build] { animation: none; }
    }
  `,
  template: `
    <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
      <button hlmBtn variant="ghost" size="sm" type="button" class="-ms-2.5" (click)="replay()">
        <ng-icon name="lucideRotateCcw" aria-hidden="true" />
        Build it again
      </button>
      <div class="flex flex-wrap gap-2">
        <arc-segmented [options]="themes" [value]="theme()" (valueChange)="chosenTheme.set($event)" label="Theme of the demo" />
        <arc-segmented [options]="directions" [(value)]="direction" label="Reading direction of the demo" />
      </div>
    </div>

    <div
      class="site-scene grid overflow-clip rounded-xl border border-border bg-background text-foreground shadow-panel transition-colors duration-(--duration-slow) lg:grid-cols-[20rem_minmax(0,1fr)]"
      [class]="chosenTheme() ?? ''"
      [dir]="direction() ?? 'ltr'"
    >
      <div class="border-b border-border bg-card p-4 lg:border-e lg:border-b-0">
        <div class="lg:sticky lg:top-18">
          <p class="ms-6 rounded-xl rounded-ee-sm bg-muted px-4 py-3 text-sm/6">
            Build a revenue page with key figures, a chart and recent activity.
          </p>
          <ol class="mt-4 grid gap-1" aria-label="Commands that build this page">
            @for (step of steps; track step.block; let i = $index) {
              <li>
                <button
                  #part
                  type="button"
                  data-build="command"
                  class="flex w-full cursor-pointer gap-2.5 rounded-md px-2.5 py-2 text-start text-sm transition-colors duration-(--duration-fast) outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-accent"
                  [style.--step]="i"
                  [attr.aria-pressed]="picked() === i"
                  (click)="pick(i)"
                >
                  <ng-icon name="lucideCheck" class="mt-0.5 icon-4 shrink-0 icon-success" aria-hidden="true" />
                  <span class="min-w-0">
                    <code class="block truncate font-mono">arc-ng add {{ step.block }}</code>
                    <span class="mt-0.5 flex items-center gap-2 text-muted-foreground">
                      <span>1 block, {{ step.components }} components</span>
                      @if (step.pro) {
                        <span hlmBadge variant="outline">Pro</span>
                      }
                    </span>
                  </span>
                </button>
              </li>
            }
          </ol>
          <p class="mt-4 border-t border-border px-2.5 pt-4 text-sm/6 text-muted-foreground">
            Choose a command to find its block. The chart is a simplified demo of the Pro block.
          </p>
        </div>
      </div>

      <div class="grid min-w-0 content-start gap-4 p-4 lg:p-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        @for (step of steps; track step.block; let i = $index) {
          <div
            #part
            data-build="block"
            class="min-w-0 rounded-lg outline-2 outline-offset-4 transition-[outline-color] duration-(--duration-base)"
            [class]="(picked() === i ? 'outline-primary' : 'outline-transparent') + (i % 3 === 0 ? ' xl:col-span-2' : ' grid')"
            [style.--step]="i"
          >
            @switch (step.block) {
              @case ('stats-overview') {
                <arc-stats-overview title="Revenue" description="Northstar, all regions" [stats]="stats()" [periods]="periods" [(period)]="period" />
              }
              @case ('area-chart-card') {
                <app-demo-area-chart-card
                  class="grid"
                  title="Recurring revenue"
                  description="Actual and target, this year"
                  mode="area"
                  [compact]="true"
                  [headlineValue]="48210"
                  [headlineDelta]="0.233"
                  [series]="series"
                  [ranges]="[]"
                />
              }
              @case ('activity-feed') {
                <arc-activity-feed title="Activity" description="Billing and sales" [items]="activity" [categories]="categories" [(category)]="category" />
              }
            }
          </div>
        }
      </div>
    </div>
  `,
})
export class BuildDemo {
  private readonly site = inject(ThemeService);
  private readonly parts = viewChildren<ElementRef<HTMLElement>>('part');

  protected readonly steps = BUILD_STEPS;
  protected readonly themes = [
    { value: 'dark' as const, label: 'Dark' },
    { value: 'light' as const, label: 'Light' },
  ];
  protected readonly directions = [
    { value: 'ltr' as const, label: 'LTR' },
    { value: 'rtl' as const, label: 'RTL' },
  ];
  protected readonly periods = [
    { value: '30d' as const, label: '30 days' },
    { value: '90d' as const, label: '90 days' },
    { value: '12m' as const, label: '12 months' },
  ];
  protected readonly categories = [
    { value: 'all', label: 'All' },
    { value: 'billing', label: 'Billing' },
    { value: 'sales', label: 'Sales' },
  ];

  /** Without a choice the demo has no theme of its own and looks like the page, also before this code has loaded. */
  protected readonly chosenTheme = signal<'dark' | 'light' | undefined>(undefined);
  protected readonly theme = computed(() => this.chosenTheme() ?? (this.site.known ? (this.site.dark() ? 'dark' : 'light') : undefined));
  protected readonly direction = signal<'ltr' | 'rtl' | undefined>('ltr');
  protected readonly picked = signal<number | null>(null);

  protected readonly period = signal<Period | undefined>('30d');
  protected readonly stats = computed(() => STATS[this.period() ?? '30d']);
  protected readonly series = SERIES;
  protected readonly activity = ACTIVITY;
  protected readonly category = signal('all');

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => this.waitUntilSeen(host, destroyRef));
    const arabic = inject(ArabicText);
    effect(() => {
      if (this.direction() === 'rtl') void arabic.start();
    });
  }

  /** Starts to build when a fifth of it is on screen, so nobody misses it. */
  private waitUntilSeen(host: HTMLElement, destroyRef: DestroyRef): void {
    if (typeof IntersectionObserver === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (host.getBoundingClientRect().top < innerHeight * 0.7) return;
    host.classList.add('waiting');
    this.replay();
    const start = () => {
      observer.disconnect();
      host.classList.remove('waiting');
    };
    const observer = new IntersectionObserver((entries) => entries.some((entry) => entry.isIntersecting) && start(), { threshold: 0.2 });
    observer.observe(host);
    // The Tab key can get here before scrolling does.
    host.addEventListener('focusin', start, { once: true });
    destroyRef.onDestroy(() => observer.disconnect());
  }

  protected pick(index: number): void {
    this.picked.update((current) => (current === index ? null : index));
    if (this.picked() === null) return;
    const block = this.parts()[this.steps.length + index].nativeElement;
    block.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  protected replay(): void {
    this.picked.set(null);
    for (const part of this.parts()) {
      for (const animation of part.nativeElement.getAnimations?.() ?? []) animation.cancel();
      // Finished animations are not listed, so the name is taken away and given back.
      part.nativeElement.style.animationName = 'none';
      void part.nativeElement.offsetWidth;
      part.nativeElement.style.animationName = '';
    }
  }
}
