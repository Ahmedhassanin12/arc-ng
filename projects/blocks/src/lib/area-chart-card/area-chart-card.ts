import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  input,
  linkedSignal,
  model,
  signal,
  viewChild,
} from '@angular/core';
import {
  ArcCountUp,
  ArcMetricDelta,
  ArcSegmented,
  HlmSkeletonImports,
  type NumberFormat,
  type SegmentOption,
} from '@arc-ng/ui';

export type ChartTone = 'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'chart-5' | 'chart-6' | 'chart-past';

export interface AreaChartPoint {
  /** Axis label for this point (e.g. `'Dec 1'`, `'Q1'`). */
  readonly label: string;
  /** Value on the Y axis, or `null` when there is none. The line then has a gap. */
  readonly value: number | null;
}

export interface AreaChartSeries {
  /** Stable unique series id. */
  readonly id: string;
  /** Display name shown beside the line and in the tooltip. */
  readonly label: string;
  /** Ordered data points (oldest to newest). A series may have fewer points than the others. */
  readonly points: readonly AreaChartPoint[];
  /** Chart color token (defaults to `--chart-1` to `--chart-6`, in order). Use `chart-past` for an earlier period. */
  readonly tone?: ChartTone;
}

interface PlottedPoint {
  readonly x: number;
  readonly y: number;
  readonly value: number;
}

interface ComputedSeries {
  readonly id: string;
  readonly label: string;
  readonly color: string;
  readonly linePath: string;
  readonly areaPath: string;
  readonly last: PlottedPoint | undefined;
  /** One entry for each label, `null` where the series has no value. */
  readonly coords: readonly (PlottedPoint | null)[];
}

const isValue = (value: number | null | undefined): value is number => Number.isFinite(value);

let nextChartUid = 0;

/** Smallest distance between two line names, in px. */
const NAME_GAP = 24;

/**
 * Block: Area / Line Chart Card (free)
 * SVG line or area chart with a period switcher, a crosshair tooltip for pointer and
 * keyboard, skeleton loading, and an empty state. Each line is named where it ends, and the
 * name shows or hides it. Names move to a legend above the chart when they do not fit.
 *
 * @example
 * <arc-area-chart-card
 *   title="Recurring revenue"
 *   [headlineValue]="48210"
 *   [headlineDelta]="0.126"
 *   [series]="series()"
 *   [ranges]="ranges"
 *   [(range)]="range" />
 */
@Component({
  selector: 'arc-area-chart-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCountUp, ArcMetricDelta, ArcSegmented, HlmSkeletonImports],
  host: { class: '@container block min-w-0' },
  template: `
    <article class="flex h-full flex-col rounded-lg shadow-panel border border-border bg-card p-4 text-card-foreground @xl:p-5">
      <header class="mb-4 flex flex-wrap items-start justify-between gap-4">
        <div class="min-w-0">
          <h2 class="text-sm font-semibold">{{ title() }}</h2>
          @if (description()) {
            <p class="mt-0.5 text-sm text-muted-foreground">
              {{ description() }}
            </p>
          }
          @if (headlineValue() !== undefined && loading()) {
            <p class="mt-2 text-figure">
              <hlm-skeleton class="inline-block h-7 w-32 align-middle" />
            </p>
          } @else if (headlineValue() !== undefined) {
            <div class="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <p class="text-figure font-semibold">
                <arc-count-up
                  [value]="headlineValue()!"
                  [format]="headlineFormat() ?? valueFormat()"
                  [currency]="currency()"
                  [locale]="locale()"
                />
              </p>
              @if (headlineDelta() !== undefined) {
                <arc-metric-delta [value]="headlineDelta()!" [locale]="locale()" />
              }
            </div>
          }
        </div>

        @if (ranges().length > 0) {
          <arc-segmented [options]="ranges()" [(value)]="range" label="Chart time range" />
        }
      </header>

      @if (loading()) {
        <div class="flex flex-1 flex-col gap-3" role="status" aria-busy="true" aria-label="Loading chart">
          <hlm-skeleton class="w-full flex-1" [style.min-height.px]="height()" />
        </div>
      } @else if (!hasPoints()) {
        <div
          class="flex flex-1 flex-col items-center justify-center rounded-md border border-border border-dashed px-4 py-12 text-center"
          [style.min-height.px]="height()"
        >
          <p class="text-sm font-semibold text-foreground">
            {{ emptyTitle() }}
          </p>
          <p class="mt-1 text-sm text-muted-foreground">
            {{ emptyDescription() }}
          </p>
        </div>
      } @else {
        @if (series().length > 1 && !namesFit()) {
          <div
            class="-ms-2 mb-2 flex flex-wrap items-center gap-1"
            role="group"
            aria-label="Chart series"
          >
            @for (s of series(); track s.id; let si = $index) {
              @let active = !hiddenSet().has(s.id);
              @let lastActive = active && visibleSeries().length <= 1;
              <button
                type="button"
                [attr.aria-pressed]="active"
                [disabled]="lastActive"
                (click)="toggleSeries(s.id)"
                class="cursor-pointer disabled:cursor-default inline-flex items-center gap-2 rounded-md px-2 py-1 text-sm outline-none transition-colors duration-(--duration-fast) enabled:hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11"
                [class]="active ? 'text-foreground' : 'text-muted-foreground line-through'"
              >
                <span
                  class="h-0.5 w-4 rounded-full"
                  [style.background]="active ? colorFor(s, si) : 'var(--input)'"
                  aria-hidden="true"
                ></span>
                {{ s.label }}
              </button>
            }
          </div>
        }

        <div class="relative flex-1">
          <div
            #plot
            class="relative h-full select-none rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
            tabindex="0"
            role="img"
            [attr.aria-label]="title() + ' chart. Use left and right arrow keys to inspect values.'"
            (pointermove)="onPointerMove($event)"
            (pointerleave)="hoveredIndex.set(null)"
            (keydown)="onKeydown($event)"
            (blur)="hoveredIndex.set(null)"
          >
            <span class="sr-only" aria-live="polite">{{ activeSummary() }}</span>
            @let g = geometry();
            <svg
              [attr.viewBox]="'0 0 ' + viewWidth() + ' ' + viewHeight()"
              class="block w-full overflow-visible [direction:ltr]"
              [style.height.px]="viewHeight()"
              aria-hidden="true"
            >
              <defs>
                @for (key of [revision()]; track key) {
                  <clipPath [attr.id]="clipId">
                    <rect
                      [attr.x]="padLeft - 4"
                      y="0"
                      [attr.width]="plotWidth() + 12"
                      [attr.height]="viewHeight()"
                      class="origin-left [transform-box:fill-box]"
                      [class]="
                        dataChanged()
                          ? 'animate-[arc-reveal_var(--duration-slow)_var(--ease-standard)_both]'
                          : ''
                      "
                    />
                  </clipPath>
                }
              </defs>

              <!-- Horizontal gridlines & Y ticks -->
              @for (tick of g.yTicks; track tick.y) {
                <line
                  [attr.x1]="padLeft"
                  [attr.x2]="viewWidth() - padRight()"
                  [attr.y1]="tick.y"
                  [attr.y2]="tick.y"
                  stroke="var(--border)"
                  stroke-width="1"
                />
                <text
                  [attr.x]="padLeft - 8"
                  [attr.y]="tick.y + 4"
                  text-anchor="end"
                  fill="var(--muted-foreground)"
                  font-size="12"
                  class="tabular-nums"
                >
                  {{ tick.label }}
                </text>
              }

              <!-- X-axis labels -->
              @for (tick of g.xTicks; track tick.index) {
                <text
                  [attr.x]="tick.x"
                  [attr.y]="viewHeight() - 6"
                  [attr.text-anchor]="tick.anchor"
                  fill="var(--muted-foreground)"
                  font-size="12"
                >
                  {{ tick.label }}
                </text>
              }

              <!-- Ties a name to its line when the name had to move -->
              @if (namesFit()) {
                @for (name of lineNames(); track name.id) {
                  @if (name.active && name.moved && name.last) {
                    <line
                      [attr.x1]="name.last.x"
                      [attr.y1]="name.last.y"
                      [attr.x2]="name.last.x + 17"
                      [attr.y2]="name.y"
                      [attr.stroke]="name.color"
                      stroke-width="1"
                    />
                  }
                }
              }

              <!-- Series paths -->
              <g [attr.clip-path]="'url(#' + clipId + ')'">
                @for (s of g.series; track s.id) {
                  @if (mode() === 'area') {
                    <path [attr.d]="s.areaPath" [attr.fill]="s.color" fill-opacity="0.08" />
                  }
                  <path
                    [attr.d]="s.linePath"
                    fill="none"
                    [attr.stroke]="s.color"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  @if (s.last; as last) {
                    <circle
                      [attr.cx]="last.x"
                      [attr.cy]="last.y"
                      r="4"
                      [attr.fill]="s.color"
                      stroke="var(--card)"
                      stroke-width="2"
                    />
                  }
                }
              </g>

              <!-- Hover crosshair & dots -->
              @if (activePoint(); as ap) {
                <line
                  [attr.x1]="ap.x"
                  [attr.x2]="ap.x"
                  [attr.y1]="padTop"
                  [attr.y2]="padTop + plotHeight()"
                  stroke="var(--input)"
                  stroke-width="1"
                />
                @for (item of ap.items; track item.id) {
                  @if (item.point; as point) {
                    <circle
                      [attr.cx]="point.x"
                      [attr.cy]="point.y"
                      r="4.5"
                      [attr.fill]="item.color"
                      stroke="var(--card)"
                      stroke-width="2"
                    />
                  }
                }
              }
            </svg>

            <!-- Floating tooltip -->
            @if (activePoint(); as ap) {
              <div
                class="pointer-events-none absolute top-2 z-10 min-w-40 rounded-md border border-border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-popover"
                [style.left]="tooltipLeft(ap.xPercent)"
                [class.-translate-x-full]="ap.xPercent > 62"
                [class.-translate-x-1/2]="ap.xPercent >= 25 && ap.xPercent <= 62"
              >
                <p class="mb-1 text-xs text-muted-foreground">{{ ap.label }}</p>
                <ul class="grid gap-1">
                  @for (item of ap.items; track item.id) {
                    <li class="flex items-center justify-between gap-4">
                      <span class="flex items-center gap-2">
                        <span
                          class="h-0.5 w-4 rounded-full"
                          [style.background]="item.color"
                          aria-hidden="true"
                        ></span>
                        {{ item.label }}
                      </span>
                      <span [class]="item.point ? 'font-semibold tabular-nums' : 'text-muted-foreground'">
                        {{ item.text }}
                      </span>
                    </li>
                  }
                </ul>
              </div>
            }
          </div>

          @if (namesFit()) {
            <div role="group" aria-label="Show or hide lines">
              @for (name of lineNames(); track name.id) {
                <button
                  type="button"
                  [attr.aria-pressed]="name.active"
                  [disabled]="name.active && visibleSeries().length <= 1"
                  (click)="toggleSeries(name.id)"
                  [class.pointer-coarse:after:-inset-y-2.5]="name.roomy"
                  class="cursor-pointer disabled:cursor-default absolute h-6 -translate-y-1/2 after:absolute after:inset-0 rounded-sm px-1.5 text-sm font-medium whitespace-nowrap outline-none transition-colors duration-(--duration-fast) enabled:hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring"
                  [class]="name.active ? 'text-foreground' : 'text-muted-foreground line-through'"
                  [style.left]="'calc(100% - ' + (padRight() - 14) + 'px)'"
                  [style.top.px]="name.y"
                >
                  {{ name.label }}
                </button>
              }
            </div>
          }
        </div>
      }
    </article>
  `,
})
export class ArcAreaChartCard<R extends string = string> {
  /** Card title. */
  readonly title = input('Revenue trend');
  /** Optional supporting description. */
  readonly description = input<string>();
  /** Optional headline KPI value shown above the chart. */
  readonly headlineValue = input<number>();
  /** Display format for `headlineValue`. Uses `valueFormat` when not set. */
  readonly headlineFormat = input<NumberFormat>();
  /** Optional period-over-period delta fraction (0.12 = +12%). */
  readonly headlineDelta = input<number>();
  /** Series plotted on the chart. */
  readonly series = input.required<readonly AreaChartSeries[]>();
  /** Optional time-range options rendered via `ArcSegmented`. */
  readonly ranges = input<SegmentOption<R>[]>([]);
  /** Display format for Y-axis ticks and tooltips. */
  readonly valueFormat = input<NumberFormat>('currency');
  /** ISO currency code when using `currency` formatting. */
  readonly currency = input('USD');
  /** Locale used for value formatting. */
  readonly locale = input('en-US');
  /** Plain lines, or a light fill under each line; `area` suits a single series. */
  readonly mode = input<'area' | 'line'>('line');
  /** Logical chart height in px. */
  readonly height = input(240);
  /** Displays skeleton placeholders when `true`. */
  readonly loading = input(false);
  /** Heading shown when no points are available. */
  readonly emptyTitle = input('No chart data');
  /** Supporting message shown when no points are available. */
  readonly emptyDescription = input('Data points will appear here once recorded.');

  /** Selected range (two-way bindable). */
  readonly range = model<R>();

  private readonly plot = viewChild<ElementRef<HTMLElement>>('plot');
  /** Drawn at the real width, so labels keep their size on narrow screens. */
  protected readonly viewWidth = signal(640);
  protected readonly padLeft = 52;
  /** Room the longest name needs beside the plot (estimated, so it also works on the server). */
  private readonly nameWidth = computed(
    () => Math.max(0, ...this.series().map((s) => s.label.length)) * 8 + 28,
  );
  /** True when every line can be named at its end instead of in a legend. */
  protected readonly namesFit = computed(() => {
    const count = this.series().length;
    return (
      count > 1 &&
      this.nameWidth() <= this.viewWidth() * 0.3 &&
      count * NAME_GAP <= this.plotHeight()
    );
  });
  protected readonly padRight = computed(() => (this.namesFit() ? this.nameWidth() : 16));
  protected readonly padTop = 16;
  protected readonly padBottom = 28;
  protected readonly viewHeight = computed(() => Math.max(160, this.height()));
  protected readonly plotWidth = computed(() => this.viewWidth() - this.padLeft - this.padRight());
  protected readonly plotHeight = computed(() => this.viewHeight() - this.padTop - this.padBottom);

  private readonly uid = nextChartUid++;
  protected readonly clipId = `arc-area-clip-${this.uid}`;
  private readonly palette: readonly ChartTone[] = [
    'chart-1',
    'chart-2',
    'chart-3',
    'chart-4',
    'chart-5',
    'chart-6',
  ];

  protected readonly hoveredIndex = signal<number | null>(null);

  private readonly hiddenSeriesIds = linkedSignal<readonly AreaChartSeries[], readonly string[]>({
    source: this.series,
    computation: (series, prev) => {
      if (!prev) return [];
      const valid = new Set(series.map((s) => s.id));
      return prev.value.filter((id) => valid.has(id));
    },
  });

  protected readonly hiddenSet = computed(() => new Set(this.hiddenSeriesIds()));

  protected readonly visibleSeries = computed(() => {
    const hidden = this.hiddenSet();
    const list = this.series().filter((s) => !hidden.has(s.id));
    return list.length > 0 ? list : this.series().slice(0, 1);
  });

  /** From the longest series, so every point can be reached. Hidden ones count too, so nothing moves. */
  protected readonly labels = computed(() =>
    this.series()
      .reduce<readonly AreaChartPoint[]>((longest, { points }) => (points.length > longest.length ? points : longest), [])
      .map((point) => point.label),
  );
  private readonly values = computed(() =>
    this.series().flatMap((s) => s.points.map((point) => point.value).filter(isValue)),
  );
  protected readonly hasPoints = computed(() => this.values().length > 0);

  private readonly valueFmt = computed(() => {
    const f = this.valueFormat();
    if (f === 'currency') {
      return new Intl.NumberFormat(this.locale(), {
        style: 'currency',
        currency: this.currency(),
        notation: 'compact',
        maximumFractionDigits: 1,
      });
    }
    if (f === 'percent') {
      return new Intl.NumberFormat(this.locale(), {
        style: 'percent',
        maximumFractionDigits: 1,
      });
    }
    if (f === 'compact') {
      return new Intl.NumberFormat(this.locale(), {
        notation: 'compact',
        maximumFractionDigits: 1,
      });
    }
    return new Intl.NumberFormat(this.locale(), { maximumFractionDigits: 0 });
  });

  private readonly exactCurrencyFmt = computed(() => {
    const style = { style: 'currency', currency: this.currency() } as const;
    return {
      whole: new Intl.NumberFormat(this.locale(), {
        ...style,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }),
      cents: new Intl.NumberFormat(this.locale(), style),
    };
  });

  /** Changes with the data, but not when the card is resized or a line is hidden. */
  protected readonly revision = computed(() =>
    JSON.stringify(this.series().map((s) => [s.id, s.points.map((p) => p.value)])),
  );

  /** False for the first drawing, so the chart only animates when its data changes. */
  protected readonly dataChanged = linkedSignal<string, boolean>({
    source: this.revision,
    computation: (_, previous) => previous !== undefined,
  });

  constructor() {
    effect((onCleanup) => {
      const el = this.plot()?.nativeElement;
      if (!el || typeof ResizeObserver === 'undefined') return;
      const measure = () => {
        if (el.clientWidth > 0) this.viewWidth.set(el.clientWidth);
      };
      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(el);
      onCleanup(() => observer.disconnect());
    });
  }

  /** The points named on the axis: up to four, or fewer when their labels would touch. */
  private labelIndices(labels: readonly string[], stepX: number): number[] {
    const last = labels.length - 1;
    if (last < 1) return [0];
    const labelWidth = Math.max(...labels.map((label) => label.length)) * 7;
    for (let parts = Math.min(3, last); parts > 1; parts--) {
      const indices = Array.from({ length: parts + 1 }, (_, i) => Math.floor((last * i) / parts));
      // The outer labels start and end at their point, the ones between are centred on it.
      const fits = indices.every((index, i) => i === 0 || (index - indices[i - 1]) * stepX >= labelWidth * 1.5 + 8);
      if (fits) return indices;
    }
    return [0, last];
  }

  protected readonly geometry = computed(() => {
    // The scale covers hidden lines too, so nothing moves when one is hidden.
    const all = this.series();
    const labels = this.labels();
    const count = labels.length;
    const pw = this.plotWidth();
    const ph = this.plotHeight();
    const baseY = this.padTop + ph;

    const allValues = this.values();
    const rawMin = allValues.length ? Math.min(...allValues) : 0;
    const rawMax = allValues.length ? Math.max(...allValues) : 1;
    const whole = allValues.every(Number.isInteger);
    const step = this.niceStep(Math.max(rawMax, 0) - Math.min(rawMin, 0), whole);
    const min = Math.floor(Math.min(rawMin, 0) / step) * step;
    const max = Math.max(Math.ceil(rawMax / step) * step, min + step);
    const range = max - min;

    const stepX = count > 1 ? pw / (count - 1) : 0;

    const divisions = Math.round(range / step);
    const yTicks = Array.from({ length: divisions + 1 }, (_, i) => ({
      y: this.padTop + (ph * i) / divisions,
      label: this.formatValue(step * (Math.round(max / step) - i)),
    }));

    const uniqueXIndices = this.labelIndices(labels, stepX);
    const xTicks = uniqueXIndices.map((idx, i) => ({
      index: idx,
      x: this.padLeft + (count > 1 ? idx * stepX : pw / 2),
      label: labels[idx] ?? '',
      anchor: i === 0 ? 'start' : i === uniqueXIndices.length - 1 ? 'end' : 'middle',
    }));

    const everySeries: ComputedSeries[] = all.map((s, index) => {
      const color = this.colorFor(s, index);
      const coords = labels.map((_, i) => {
        const value = s.points[i]?.value;
        if (!isValue(value)) return null;
        return {
          x: this.padLeft + (count > 1 ? i * stepX : pw / 2),
          y: this.padTop + (1 - (value - min) / range) * ph,
          value,
        };
      });
      const runs = this.unbroken(coords);
      const linePath = runs.map((run) => this.buildPath(run)).join(' ');
      const last = runs.at(-1)?.at(-1);
      const areaPath = runs
        .map((run) => `${this.buildPath(run)} L${run[run.length - 1].x},${baseY} L${run[0].x},${baseY} Z`)
        .join(' ');
      return {
        id: s.id,
        label: s.label,
        color,
        linePath,
        areaPath,
        coords,
        last,
      };
    });

    const visibleIds = new Set(this.visibleSeries().map((s) => s.id));
    const series = everySeries.filter((s) => visibleIds.has(s.id));
    return { yTicks, xTicks, series, everySeries };
  });

  /** Line names at the height where each line ends, moved apart where they would overlap. */
  protected readonly lineNames = computed(() => {
    const { series, everySeries } = this.geometry();
    const bottom = this.padTop + this.plotHeight();
    const names = everySeries
      .map((s) => ({
        id: s.id,
        label: s.label,
        color: s.color,
        last: s.last,
        active: series.includes(s),
      }))
      .sort((a, b) => (a.last?.y ?? bottom) - (b.last?.y ?? bottom));

    // Names that would overlap form a group, centred on the ends of their lines.
    const groups: { total: number; size: number }[] = [];
    names.forEach((name, i) => {
      let group = { total: (name.last?.y ?? bottom) - i * NAME_GAP, size: 1 };
      while (groups.length > 0) {
        const above = groups[groups.length - 1];
        if (above.total / above.size <= group.total / group.size) break;
        groups.pop();
        group = {
          total: above.total + group.total,
          size: above.size + group.size,
        };
      }
      groups.push(group);
    });
    const lowest = bottom - (names.length - 1) * NAME_GAP;
    const offsets = groups.flatMap((g) =>
      Array.from({ length: g.size }, () =>
        Math.max(this.padTop, Math.min(lowest, g.total / g.size)),
      ),
    );
    const placed = names.map((name, i) => ({
      ...name,
      y: offsets[i] + i * NAME_GAP,
    }));
    return placed.map((name, i) => ({
      ...name,
      moved: Math.abs(name.y - (name.last?.y ?? name.y)) > 1,
      roomy: [placed[i - 1], placed[i + 1]].every((n) => !n || Math.abs(n.y - name.y) >= 44),
    }));
  });

  protected readonly activePoint = computed(() => {
    const idx = this.hoveredIndex();
    const g = this.geometry();
    const labels = this.labels();
    if (idx === null || idx < 0 || idx >= labels.length || g.series.length === 0) return null;

    const x = this.padLeft + (labels.length > 1 ? (idx * this.plotWidth()) / (labels.length - 1) : this.plotWidth() / 2);

    return {
      index: idx,
      label: labels[idx],
      x,
      xPercent: (x / this.viewWidth()) * 100,
      items: g.series.map((s) => {
        const point = s.coords[idx];
        return { id: s.id, label: s.label, color: s.color, point, text: point ? this.formatExact(point.value) : 'No data' };
      }),
    };
  });

  /** Read out as the crosshair moves. */
  protected readonly activeSummary = computed(() => {
    const point = this.activePoint();
    if (!point) return '';
    const values = point.items.map((i) => `${i.label} ${i.text}`);
    return `${point.label}: ${values.join(', ')}`;
  });

  protected colorFor(series: AreaChartSeries, index: number): string {
    const tone = series.tone ?? this.palette[index % this.palette.length];
    return `var(--${tone})`;
  }

  protected toggleSeries(id: string): void {
    const hidden = this.hiddenSet();
    if (hidden.has(id)) {
      this.hiddenSeriesIds.set([...hidden].filter((item) => item !== id));
      return;
    }
    if (this.visibleSeries().length <= 1) return;
    this.hiddenSeriesIds.set([...hidden, id]);
  }

  protected onPointerMove(event: PointerEvent): void {
    const count = this.labels().length;
    if (count === 0) return;
    const host = event.currentTarget as HTMLElement;
    const rect = host.getBoundingClientRect();
    if (rect.width <= 0) return;

    const relX = ((event.clientX - rect.left) / rect.width) * this.viewWidth();
    const ratio = (relX - this.padLeft) / Math.max(1, this.plotWidth());
    const clamped = Math.min(1, Math.max(0, ratio));
    this.hoveredIndex.set(Math.round(clamped * (count - 1)));
  }

  protected onKeydown(event: KeyboardEvent): void {
    const count = this.labels().length;
    if (count === 0) return;
    const current = this.hoveredIndex() ?? count - 1;
    let next = -1;
    if (event.key === 'ArrowRight') next = Math.min(count - 1, current + 1);
    else if (event.key === 'ArrowLeft') next = Math.max(0, current - 1);
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = count - 1;
    else if (event.key === 'Escape') {
      this.hoveredIndex.set(null);
      return;
    }
    if (next < 0) return;
    event.preventDefault();
    this.hoveredIndex.set(next);
  }

  protected tooltipLeft(xPercent: number): string {
    return `${Math.min(96, Math.max(4, xPercent))}%`;
  }

  /** Short form for the axis, e.g. `$1.5K`. */
  protected formatValue(value: number): string {
    return this.valueFmt().format(value);
  }

  /** Full amount for the tooltip, e.g. `$1,431`. */
  protected formatExact(value: number): string {
    return this.valueFormat() === 'currency'
      ? this.exactCurrencyFmt()[Number.isInteger(value) ? 'whole' : 'cents'].format(value)
      : this.formatValue(value);
  }

  /** Round distance between axis labels that splits `span` into about three parts. */
  private niceStep(span: number, whole: boolean): number {
    if (span <= 0) return 1;
    const raw = span / 3;
    const magnitude = 10 ** Math.floor(Math.log10(raw));
    const factor = [1, 1.5, 2, 2.5, 3, 4, 5, 10].find((n) => n * magnitude >= raw) ?? 10;
    const step = factor * magnitude;
    return whole ? Math.max(1, Math.ceil(step)) : step;
  }

  /** The stretches of a line between its missing values. */
  private unbroken(coords: readonly (PlottedPoint | null)[]): PlottedPoint[][] {
    const runs: PlottedPoint[][] = [];
    coords.forEach((point, i) => {
      if (!point) return;
      if (coords[i - 1]) runs[runs.length - 1].push(point);
      else runs.push([point]);
    });
    return runs;
  }

  /** A value alone between two gaps becomes a line of no length, which shows as a dot. */
  private buildPath(run: readonly PlottedPoint[]): string {
    const points = run.length === 1 ? [run[0], run[0]] : run;
    return `M${points.map((point) => `${point.x},${point.y}`).join(' L')}`;
  }
}
