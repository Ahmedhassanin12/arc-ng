import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import {
  ArcCountUp,
  ArcMetricDelta,
  ArcSegmented,
  ArcSparkline,
  HlmSkeletonImports,
  type NumberFormat,
  type SegmentOption,
} from '@arc-ng/ui';
import { NgIcon } from '@ng-icons/core';

export interface StatItem {
  /** Stable id used for tracking. */
  id: string;
  label: string;
  value: number;
  format?: NumberFormat;
  /** Fixed number of decimal places. Money is whole without it, so use `2` for `$49.99`. */
  fractionDigits?: number;
  /** ISO currency code when `format` is `currency`. Defaults to `USD`. */
  currency?: string;
  /** Change vs previous period, as a fraction (0.12 = +12%). Leave it out when there is nothing to compare. */
  delta?: number;
  /** Trend points for the sparkline, oldest first. */
  trend?: number[];
  /** Gives the figure the whole width, with its trend as a large chart and its range under it. The points of `trend` are in the unit of `value`. */
  featured?: boolean;
  /** Draws `trend` as bars, the latest in full colour, in place of the line. */
  chart?: 'line' | 'bars';
  /** Which of `--chart-1` to `--chart-6` colours the chart, bars or progress. Defaults to 1. */
  color?: 1 | 2 | 3 | 4 | 5 | 6;
  /** The most `value` can be, such as the seats of a plan. Shows how much is used, in place of `trend`. */
  limit?: number;
  /** Name of an icon your app gives to `provideIcons`, shown beside the label. */
  icon?: string;
  /** Short words after the change, such as `vs last month`. */
  note?: string;
  /** Set for metrics where going down is good (churn, refunds, latency). */
  lowerIsBetter?: boolean;
}

/**
 * Block: Stats Overview
 * One panel of key figures with their change and trend, plus a period switcher.
 * Figures count to their new value when the period changes.
 *
 * @example
 * <arc-stats-overview
 *   title="Overview"
 *   [stats]="statsFor(period())"
 *   [periods]="periods"
 *   [(period)]="period" />
 */
@Component({
  selector: 'arc-stats-overview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCountUp, ArcMetricDelta, ArcSegmented, ArcSparkline, HlmSkeletonImports, NgIcon],
  host: { class: '@container block min-w-0' },
  template: `
    <header class="mb-4 flex flex-wrap items-end justify-between gap-4">
      <div class="min-w-0">
        <h2 class="text-title font-semibold">{{ title() }}</h2>
        @if (description()) {
          <p class="mt-1 text-sm text-muted-foreground">{{ description() }}</p>
        }
      </div>
      @if (periods().length) {
        <arc-segmented [options]="periods()" [(value)]="period" label="Time period" />
      }
    </header>

    @if (!loading() && stats().length === 0) {
      <div class="rounded-lg border border-dashed border-border p-8 text-center">
        <p class="text-sm font-semibold text-foreground">{{ emptyTitle() }}</p>
        <p class="mt-1 text-sm text-muted-foreground">{{ emptyDescription() }}</p>
      </div>
    } @else {
      <!-- One panel: the 1px gaps let the border colour through as dividers. -->
      <div
        class="flex flex-wrap"
        [class]="cards() ? 'gap-3' : 'gap-px overflow-hidden rounded-lg border border-border bg-border bg-clip-padding'"
        [attr.role]="loading() ? 'status' : null"
        [attr.aria-busy]="loading() || null"
        [attr.aria-label]="loading() ? 'Loading metrics' : null"
      >
        @if (loading()) {
          @for (sk of skeletonIndices(); track sk) {
            <article class="flex grow flex-col bg-card" [class]="tileClass()">
              <hlm-skeleton class="h-5 w-24" />
              <!-- As tall as the figure, so nothing moves when it arrives. -->
              <hlm-skeleton class="mt-1 w-28 text-figure">&nbsp;</hlm-skeleton>
              <hlm-skeleton class="mt-1 h-5 w-14" />
              <hlm-skeleton class="mt-4 h-8 w-full" />
            </article>
          }
        } @else {
          @for (stat of stats(); track stat.id) {
            <article class="flex grow flex-col bg-card" [class]="tileClass(stat)">
              <!-- The words of a featured figure stay in the first column. -->
              <div class="min-w-0">
              <div class="flex items-center gap-2" [class.justify-between]="cards()">
                @if (stat.icon) {
                  <span class="grid shrink-0 place-items-center rounded-md bg-muted" [class]="cards() ? 'order-last size-6' : 'size-7'" aria-hidden="true">
                    <ng-icon [name]="stat.icon" class="icon-4 icon-muted-foreground" />
                  </span>
                }
                <h3 class="text-sm font-medium text-muted-foreground">{{ stat.label }}</h3>
              </div>
              <p class="font-semibold" [class]="cards() ? 'text-title' : 'mt-1 text-figure'">
                <arc-count-up
                  [value]="stat.value"
                  [format]="stat.format ?? 'number'"
                  [currency]="stat.currency ?? 'USD'"
                  [locale]="locale()"
                  [fractionDigits]="stat.fractionDigits"
                />
              </p>
              @if (stat.delta !== undefined || stat.note) {
                <p class="flex flex-wrap items-center gap-x-1.5" [class.mt-1]="!cards()">
                  @if (stat.delta !== undefined) {
                    <!-- In a card the arrow sits in a soft circle of its own colour. -->
                    <arc-metric-delta
                      [class]="cards() ? '[&_svg]:size-5 [&_svg]:rounded-full [&_svg]:bg-[color-mix(in_oklch,currentColor_14%,transparent)] [&_svg]:p-1' : ''"
                      [value]="stat.delta"
                      [locale]="locale()"
                      [lowerIsBetter]="stat.lowerIsBetter ?? false"
                    />
                  }
                  @if (stat.note) {
                    <span class="text-sm text-muted-foreground">{{ stat.note }}</span>
                  }
                </p>
              }
              </div>
              @if (stat.limit !== undefined) {
                <!-- The figure and the note say the same in words. -->
                <div class="mt-auto" [class]="cards() ? 'pt-2' : 'pt-4'" aria-hidden="true">
                  <div class="flex items-end gap-0.5" [class]="cards() ? 'h-6' : 'h-8'">
                    @for (part of parts; track part) {
                      <span
                        class="h-full flex-1 rounded-full"
                        [class.bg-muted]="part >= used(stat)"
                        [style.background-color]="part < used(stat) ? paint(stat) : null"
                      ></span>
                    }
                  </div>
                </div>
              } @else if (stat.trend; as points) {
                <!-- An empty list keeps its space, so a period without points does not move anything. -->
                @if (stat.featured) {
                  @let area = shape(points);
                  <div class="min-w-0 pt-3 @xl:pt-0">
                    <div class="relative h-16" aria-hidden="true">
                      <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="size-full overflow-visible rtl:-scale-x-100">
                        <path [attr.d]="area.fill" [style.fill]="paint(stat)" fill-opacity="0.12" />
                        <path [attr.d]="area.line" fill="none" [style.stroke]="paint(stat)" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
                        <path [attr.d]="area.latest" [style.stroke]="paint(stat)" stroke-width="8" stroke-linecap="round" vector-effect="non-scaling-stroke" />
                      </svg>
                    </div>
                    @if (points.length) {
                      <dl class="flex flex-wrap justify-end gap-x-4 border-t border-border pt-1.5 text-sm">
                        @for (entry of range(stat, points); track entry.label) {
                          <div class="flex gap-1">
                            <dt class="order-last text-muted-foreground">{{ entry.label }}</dt>
                            <dd class="font-medium tabular-nums">{{ entry.value }}</dd>
                          </div>
                        }
                      </dl>
                    }
                  </div>
                } @else if (stat.chart === 'bars') {
                  <div class="mt-auto" [class]="cards() ? 'pt-2' : 'pt-4'" aria-hidden="true">
                    <div class="flex items-end gap-0.5" [class]="cards() ? 'h-6' : 'h-8'">
                      @for (point of points; track $index; let last = $last) {
                        <span
                          class="min-h-1 flex-1 rounded-full"
                          [style.height.%]="height(point, points)"
                          [style.background-color]="last ? paint(stat) : 'var(--chart-past)'"
                        ></span>
                      }
                    </div>
                  </div>
                } @else {
                  <arc-sparkline class="pe-1" [class]="cards() ? 'mt-2 h-6' : 'mt-4 h-8'" [points]="points" />
                }
              }
            </article>
          }
        }
      </div>
    }
  `,
})
export class ArcStatsOverview<P extends string = string> {
  /** Section heading. */
  readonly title = input('Overview');
  /** Optional sub-heading. */
  readonly description = input<string>();
  /** Metrics to display. */
  readonly stats = input.required<StatItem[]>();
  /** Period options; pass an empty array to hide the switcher. */
  readonly periods = input<SegmentOption<P>[]>([]);
  /** `panel` joins the figures with dividers, `cards` gives each one a card of its own. */
  readonly appearance = input<'panel' | 'cards'>('panel');
  /** Words under the chart of a featured figure. */
  readonly rangeLabels = input({ highest: 'highest', lowest: 'lowest', average: 'average' });
  /** Locale used to write the figures. */
  readonly locale = input('en-US');
  /** Displays skeleton placeholders when `true`. */
  readonly loading = input(false);
  /** Number of skeleton figures rendered while loading. */
  readonly skeletonCards = input(4);
  /** Heading shown when `stats` is empty. */
  readonly emptyTitle = input('No metrics yet');
  /** What to do next, shown when `stats` is empty. */
  readonly emptyDescription = input('Choose another period, or come back when there is data.');
  /** Selected period (two-way bindable). Listen to `periodChange` to refetch. */
  readonly period = model<P>();

  protected readonly cards = computed(() => this.appearance() === 'cards');
  /** Four figures go two by two or in one row, never three and a leftover. */
  private readonly tileWidth = computed(() => {
    const count = this.loading() ? this.skeletonCards() : this.stats().filter((stat) => !stat.featured).length;
    return count % 4 === 0 ? 'basis-2/5 @4xl:basis-1/5' : 'basis-40 @xl:basis-48';
  });

  protected tileClass(stat?: StatItem): string {
    const card = this.cards() ? 'rounded-lg border border-border p-3 shadow-panel ' : 'p-4 @sm:p-5 ';
    // A featured figure puts its chart beside it where there is room.
    return card + (stat?.featured ? 'basis-full @xl:grid @xl:grid-cols-[minmax(10rem,auto)_minmax(0,1fr)] @xl:gap-x-6' : this.tileWidth());
  }

  protected paint(stat: StatItem): string {
    return `var(--chart-${stat.color ?? 1})`;
  }

  protected readonly parts = Array.from({ length: 20 }, (_, index) => index);

  /** How many of the parts of the limit are filled. */
  protected used(stat: StatItem): number {
    return stat.limit ? Math.round(Math.min(1, Math.max(0, stat.value / stat.limit)) * this.parts.length) : 0;
  }

  /** Paths of the large chart, in a box of 100 by 100. */
  protected shape(points: readonly number[]): { line: string; fill: string; latest: string } {
    if (points.length === 0) return { line: '', fill: '', latest: '' };
    const all = points.length === 1 ? [points[0], points[0]] : points;
    const top = Math.max(...all);
    const bottom = Math.min(0, ...all);
    const at = all.map((point, index) => {
      const x = (index / (all.length - 1)) * 100;
      const y = 100 - ((point - bottom) / (top - bottom || 1)) * 92;
      return [x, y] as const;
    });
    const line = 'M' + at.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' L');
    return { line, fill: `${line} L100,100 L0,100 Z`, latest: `M100,${at[at.length - 1][1].toFixed(2)}h0` };
  }

  /** The highest, lowest and average point, written like the figure. */
  protected range(stat: StatItem, points: readonly number[]): { label: string; value: string }[] {
    const format = stat.format ?? 'number';
    const digits = stat.fractionDigits ?? (format === 'currency' ? 0 : 1);
    const write = new Intl.NumberFormat(this.locale(), {
      style: format === 'currency' || format === 'percent' ? format : 'decimal',
      notation: format === 'compact' ? 'compact' : 'standard',
      currency: stat.currency ?? 'USD',
      maximumFractionDigits: digits,
      minimumFractionDigits: 0,
    });
    const labels = this.rangeLabels();
    return [
      { label: labels.highest, value: write.format(Math.max(...points)) },
      { label: labels.lowest, value: write.format(Math.min(...points)) },
      { label: labels.average, value: write.format(points.reduce((sum, point) => sum + point, 0) / points.length) },
    ];
  }

  /** Bars start at zero, so their heights can be compared honestly. */
  protected height(point: number, points: readonly number[]): number {
    const top = Math.max(...points);
    return top > 0 ? Math.max(0, (point / top) * 100) : 0;
  }

  protected readonly skeletonIndices = computed(() =>
    Array.from({ length: Math.max(1, this.skeletonCards()) }, (_, i) => i),
  );
}
