import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import {
  ArcCountUp,
  ArcMetricDelta,
  ArcSegmented,
  ArcSparkline,
  HlmCardImports,
  HlmSkeletonImports,
  roundMetricDelta,
  type NumberFormat,
  type SegmentOption,
} from '@arc-ng/ui';

export interface StatItem {
  /** Stable id used for tracking. */
  id: string;
  label: string;
  value: number;
  format?: NumberFormat;
  /** Change vs previous period, as a fraction (0.12 = +12%). */
  delta: number;
  /** Trend points for the sparkline, oldest first. */
  trend: number[];
  /** Set for metrics where going down is good (churn, refunds, latency). */
  lowerIsBetter?: boolean;
}

/**
 * Block: Stats Overview
 * KPI cards with animated values, deltas and sparklines, plus a period switcher.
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
  imports: [
    ArcCountUp,
    ArcMetricDelta,
    ArcSegmented,
    ArcSparkline,
    HlmCardImports,
    HlmSkeletonImports,
  ],
  host: { class: 'block min-w-0' },
  template: `
    <header class="mb-5 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 class="text-lg font-semibold tracking-tight">{{ title() }}</h2>
        @if (description()) {
          <p class="mt-1 text-sm text-muted-foreground">{{ description() }}</p>
        }
      </div>
      @if (periods().length) {
        <arc-segmented [options]="periods()" [(value)]="period" label="Time period" />
      }
    </header>

    @if (loading()) {
      <div
        class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        aria-busy="true"
        aria-label="Loading metrics"
      >
        @for (sk of skeletonIndices(); track sk) {
          <article hlmCard class="gap-0 py-5 shadow-card">
            <div hlmCardContent class="flex flex-col gap-3 px-5">
              <div class="flex items-center justify-between gap-2">
                <hlm-skeleton class="h-4 w-24" />
                <hlm-skeleton class="h-5 w-14 rounded-full" />
              </div>
              <hlm-skeleton class="h-8 w-28" />
              <hlm-skeleton class="mt-1 h-10 w-full rounded-md" />
            </div>
          </article>
        }
      </div>
    } @else {
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        @for (stat of stats(); track stat.id; let i = $index) {
          <article
            hlmCard
            class="group relative gap-0 py-5 shadow-card transition-[box-shadow,translate] duration-(--duration-base) ease-out hover:-translate-y-0.5 hover:shadow-card-hover"
            [style.animation]="'arc-rise var(--duration-slow) var(--ease-out) both'"
            [style.animation-delay]="i * 60 + 'ms'"
          >
            <div hlmCardContent class="px-5">
              <div class="flex items-center justify-between gap-2">
                <h3 class="text-sm font-medium text-muted-foreground">{{ stat.label }}</h3>
                <arc-metric-delta
                  [value]="stat.delta"
                  [lowerIsBetter]="stat.lowerIsBetter ?? false"
                />
              </div>

              <p class="mt-3 text-3xl font-semibold tracking-tight">
                <arc-count-up [value]="stat.value" [format]="stat.format ?? 'number'" />
              </p>

              <arc-sparkline
                class="mt-4 h-10"
                [points]="stat.trend"
                [tone]="trendTone(stat)"
              />
            </div>
          </article>
        } @empty {
          <p class="col-span-full rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
            No metrics yet.
          </p>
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
  /** Displays skeleton placeholder cards when `true`. */
  readonly loading = input(false);
  /** Number of skeleton cards rendered while loading. */
  readonly skeletonCards = input(4);
  /** Selected period (two-way bindable). Listen to `periodChange` to refetch. */
  readonly period = model<P>();

  protected readonly skeletonIndices = computed(() =>
    Array.from({ length: Math.max(1, this.skeletonCards()) }, (_, i) => i),
  );

  /** Sparkline tone matching the delta badge: neutral when the change rounds to zero. */
  protected trendTone(stat: StatItem): 'primary' | 'success' | 'danger' {
    const delta = roundMetricDelta(stat.delta);
    if (delta === 0) return 'primary';
    return delta > 0 !== (stat.lowerIsBetter ?? false) ? 'success' : 'danger';
  }
}
