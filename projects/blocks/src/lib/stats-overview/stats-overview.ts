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
  imports: [ArcCountUp, ArcMetricDelta, ArcSegmented, ArcSparkline, HlmSkeletonImports],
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
        class="flex flex-wrap gap-px overflow-hidden rounded-lg border border-border bg-border bg-clip-padding"
        [attr.role]="loading() ? 'status' : null"
        [attr.aria-busy]="loading() || null"
        [attr.aria-label]="loading() ? 'Loading metrics' : null"
      >
        @if (loading()) {
          @for (sk of skeletonIndices(); track sk) {
            <article class="flex grow flex-col bg-card p-4 @sm:p-5" [class]="tileWidth()">
              <hlm-skeleton class="h-5 w-24" />
              <!-- As tall as the figure, so nothing moves when it arrives. -->
              <hlm-skeleton class="mt-1 w-28 text-figure">&nbsp;</hlm-skeleton>
              <hlm-skeleton class="mt-1 h-5 w-14" />
              <hlm-skeleton class="mt-4 h-8 w-full" />
            </article>
          }
        } @else {
          @for (stat of stats(); track stat.id) {
            <article class="flex grow flex-col bg-card p-4 @sm:p-5" [class]="tileWidth()">
              <h3 class="text-sm font-medium text-muted-foreground">{{ stat.label }}</h3>
              <p class="mt-1 text-figure font-semibold">
                <arc-count-up
                  [value]="stat.value"
                  [format]="stat.format ?? 'number'"
                  [currency]="stat.currency ?? 'USD'"
                  [locale]="locale()"
                  [fractionDigits]="stat.fractionDigits"
                />
              </p>
              @if (stat.delta !== undefined) {
                <arc-metric-delta
                  class="mt-1"
                  [value]="stat.delta"
                  [locale]="locale()"
                  [lowerIsBetter]="stat.lowerIsBetter ?? false"
                />
              }
              <!-- An empty list keeps its space, so a period without points does not move anything. -->
              @if (stat.trend; as points) {
                <arc-sparkline class="mt-4 h-8 pe-1" [points]="points" />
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

  /** Four figures go two by two or in one row, never three and a leftover. */
  protected readonly tileWidth = computed(() =>
    (this.loading() ? this.skeletonCards() : this.stats().length) % 4 === 0
      ? 'basis-2/5 @4xl:basis-1/5'
      : 'basis-40 @xl:basis-56',
  );
  protected readonly skeletonIndices = computed(() =>
    Array.from({ length: Math.max(1, this.skeletonCards()) }, (_, i) => i),
  );
}
