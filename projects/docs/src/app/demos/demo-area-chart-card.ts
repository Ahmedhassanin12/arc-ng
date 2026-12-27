import { ChangeDetectionStrategy, Component, computed, input, model, signal } from '@angular/core';
import {
  ArcCountUp,
  ArcMetricDelta,
  ArcSegmented,
  HlmCardImports,
  HlmSkeletonImports,
  type NumberFormat,
  type SegmentOption,
} from '@arc-ng/ui';

export interface AreaChartSeries {
  readonly id: string;
  readonly label: string;
  readonly points: readonly { readonly label: string; readonly value: number }[];
  readonly tone?: 'chart-past' | 'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'chart-5' | 'chart-6';
}

function demoSeries(
  labels: readonly string[],
  web: readonly number[],
  mobile: readonly number[],
): readonly AreaChartSeries[] {
  const points = (values: readonly number[]) =>
    values.map((value, i) => ({ label: labels[i], value }));
  return [
    { id: 'web', label: 'Web', tone: 'chart-1', points: points(web) },
    { id: 'mobile', label: 'Mobile', tone: 'chart-2', points: points(mobile) },
  ];
}

const DEMO_SERIES: Readonly<Record<string, readonly AreaChartSeries[]>> = {
  '7d': demoSeries(
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    [1300, 1520, 1480, 1760, 1990, 1640, 1870],
    [480, 560, 610, 640, 820, 900, 860],
  ),
  '30d': demoSeries(
    ['Nov 24', 'Dec 1', 'Dec 8', 'Dec 15', 'Dec 22'],
    [7200, 8100, 8900, 10400, 11800],
    [2600, 3100, 3900, 4300, 5200],
  ),
  '90d': demoSeries(['Oct', 'Nov', 'Dec'], [28400, 33900, 41200], [9800, 12600, 17100]),
};
export const DEMO_RANGES = [
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: '90d', label: '90 days' },
];

/**
 * Independently authored demo-only preview for the `area-chart-card` docs page and templates.
 * Isolated from the private Pro `ArcAreaChartCard` implementation.
 */
@Component({
  selector: 'app-demo-area-chart-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCountUp, ArcMetricDelta, ArcSegmented, HlmCardImports, HlmSkeletonImports],
  host: { class: 'block min-w-0' },
  template: `
    <section hlmCard class="h-full" [size]="compact() ? 'sm' : 'default'">
      <div class="flex flex-wrap items-start justify-between gap-3 px-(--card-spacing)">
        <div>
          <h2 hlmCardTitle class="text-sm font-semibold">{{ title() }}</h2>
          @if (description()) {
            <p hlmCardDescription>{{ description() }}</p>
          }
          @if (!loading() && slots().length) {
          <p class="mt-2 flex items-center gap-2">
            <arc-count-up
              class="text-figure font-semibold"
              [value]="headline()"
              [format]="headlineFormat() ?? valueFormat()"
            />
            @if (headlineDelta() !== undefined) {
              <arc-metric-delta [value]="headlineDelta()!" />
            }
          </p>
          }
        </div>
        @if (ranges().length) {
          <arc-segmented [options]="ranges()" [(value)]="range" label="Chart range" />
        }
      </div>

      @if (loading()) {
        <div hlmCardContent role="status" aria-busy="true" aria-label="Loading the chart"><hlm-skeleton class="h-72 w-full" /></div>
      } @else if (!slots().length) {
        <div hlmCardContent>
          <div class="grid h-72 place-content-center rounded-md border border-dashed border-border px-4 text-center text-sm">
            <p class="font-medium">{{ emptyTitle() }}</p>
            <p class="mt-1 text-muted-foreground">{{ emptyDescription() }}</p>
          </div>
        </div>
      } @else {
      <!-- Time runs from left to right in every language. -->
      <div hlmCardContent dir="ltr" class="flex flex-1 flex-col">
        <div class="relative me-10" [class.flex-1]="compact()" [style.min-height.px]="compact() ? 232 : height()" (mouseleave)="active.set(null)">
          <svg
            class="absolute inset-0 size-full"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            @for (y of [25, 50, 75, 100]; track y) {
              <line
                x1="0"
                x2="100"
                [attr.y1]="y"
                [attr.y2]="y"
                stroke="var(--border)"
                vector-effect="non-scaling-stroke"
              />
            }
            @for (line of lines(); track line.id) {
              @if (mode() === 'area') {
                <polygon [attr.points]="line.fill" [attr.fill]="line.color" opacity="0.08" />
              }
              <polyline
                [attr.points]="line.path"
                [attr.stroke]="line.color"
                fill="none"
                stroke-width="2"
                stroke-linejoin="round"
                vector-effect="non-scaling-stroke"
              />
            }
          </svg>

          <div class="absolute inset-0 flex">
            @for (slot of slots(); track $index) {
              <button
                type="button"
                class="flex-1 rounded-md outline-none hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring"
                [attr.aria-label]="slot.summary"
                (mouseenter)="active.set($index)"
                (focus)="active.set($index)"
                (blur)="active.set(null)"
                (click)="active.set($index)"
              ></button>
            }
          </div>

          @for (line of lines(); track line.id) {
            <span
              class="pointer-events-none absolute size-2 -translate-1/2 rounded-full"
              [style.background]="line.color"
              [style.left.%]="line.endX"
              [style.top.%]="line.end"
              aria-hidden="true"
            ></span>
            <span
              class="pointer-events-none absolute ms-2 -translate-y-1/2 bg-card px-1 text-sm font-medium"
              [style.left.%]="line.endX"
              [style.top.%]="line.end"
            >
              {{ line.label }}
            </span>
          }

          @if (current(); as slot) {
            <div
              class="pointer-events-none absolute inset-y-0 border-l border-border"
              [style.left.%]="slot.x"
              aria-hidden="true"
            >
              <div
                class="absolute top-0 w-max rounded-md border border-border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-popover"
                [class]="slot.x > 50 ? 'right-2' : 'left-2'"
              >
                <p class="mb-1 font-medium">{{ slot.label }}</p>
                @for (entry of slot.entries; track entry.id) {
                  <p class="flex items-center gap-2">
                    <span class="h-0.5 w-3 rounded-full" [style.background]="entry.color"></span>
                    <span class="font-semibold tabular-nums">{{ entry.text }}</span>
                    <span class="text-muted-foreground">{{ entry.label }}</span>
                  </p>
                }
              </div>
            </div>
          }
        </div>

        <div class="@container me-10 mt-2 flex text-xs text-muted-foreground" aria-hidden="true">
          @for (slot of slots(); track $index) {
            <!-- Narrow charts name every third point, so the names never touch. -->
            <span class="flex min-w-0 flex-1 justify-center whitespace-nowrap" [class]="slots().length > 7 && $index % 3 ? '@max-md:invisible' : ''">{{ slot.label }}</span>
          }
        </div>
      </div>
      }
    </section>
  `,
})
export class DemoAreaChartCard<R extends string = string> {
  /** Card heading. */
  readonly title = input('Revenue by device');
  /** Supporting text under the heading. */
  readonly description = input<string>();
  /** Big number; defaults to the total of all points. */
  readonly headlineValue = input<number>();
  /** Fractional change shown beside the big number. */
  readonly headlineDelta = input<number>();
  /** Lines to draw; sample data is used when omitted. */
  readonly series = input<readonly AreaChartSeries[]>();
  /** Options of the range switcher. */
  readonly ranges = input<SegmentOption<R>[]>([]);
  /** Selected range. */
  readonly range = model<R>('30d' as R);
  /** Number format for values. */
  readonly valueFormat = input<NumberFormat>('currency');
  /** Filled areas or plain lines. */
  readonly mode = input<'area' | 'line'>('line');

  /** Number format for the big number. */
  readonly headlineFormat = input<NumberFormat>();
  /** Height of the plot in pixels. */
  readonly height = input(208);
  /** Placeholder instead of the chart. */
  readonly loading = input(false);
  /** Heading when there is no data. */
  readonly emptyTitle = input('No chart data');
  /** What to do when there is no data. */
  readonly emptyDescription = input('Data will appear here once it is recorded.');
  /** Less space around the chart. */
  readonly compact = input(false);

  protected readonly active = signal<number | null>(null);

  private readonly shown = computed(() => this.series() ?? DEMO_SERIES[this.range()] ?? []);

  protected readonly headline = computed(
    () =>
      this.headlineValue() ??
      this.shown().reduce((sum, s) => sum + s.points.reduce((t, p) => t + p.value, 0), 0),
  );

  protected readonly lines = computed(() => {
    const all = this.shown();
    const top = (Math.max(0, ...all.flatMap((s) => s.points.map((p) => p.value))) || 1) * 1.1;
    return all.map((s, index) => {
      const at = (i: number) => ((i + 0.5) / s.points.length) * 100;
      const path = s.points.map((p, i) => `${at(i)},${100 - (p.value / top) * 100}`).join(' ');
      return {
        id: s.id,
        label: s.label,
        color: `var(--${s.tone ?? `chart-${index + 1}`})`,
        path,
        endX: at(s.points.length - 1),
        end: 100 - ((s.points.at(-1)?.value ?? 0) / top) * 100,
        fill: `${at(0)},100 ${path} ${at(s.points.length - 1)},100`,
      };
    });
  });

  protected readonly slots = computed(() => {
    const all = this.shown();
    const format = new Intl.NumberFormat('en-US', {
      notation: this.valueFormat() === 'compact' ? 'compact' : 'standard',
      ...(this.valueFormat() === 'currency' && {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0,
      }),
      ...(this.valueFormat() === 'percent' && { style: 'percent', maximumFractionDigits: 1 }),
    });
    return (all[0]?.points ?? []).map((point, i, points) => {
      const entries = all.map((s, index) => ({
        id: s.id,
        label: s.label,
        color: `var(--${s.tone ?? `chart-${index + 1}`})`,
        text: format.format(s.points[i]?.value ?? 0),
      }));
      return {
        label: point.label,
        x: ((i + 0.5) / points.length) * 100,
        entries,
        summary: `${point.label}: ${entries.map((e) => `${e.label} ${e.text}`).join(', ')}`,
      };
    });
  });

  protected readonly current = computed(() => {
    const index = this.active();
    return index === null ? undefined : this.slots()[index];
  });
}
