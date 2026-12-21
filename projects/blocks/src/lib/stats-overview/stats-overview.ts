import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import {
  ArcCountUp,
  ArcSegmented,
  ArcSparkline,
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
  imports: [ArcCountUp, ArcSegmented, ArcSparkline],
  host: { class: 'block' },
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

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      @for (stat of stats(); track stat.id; let i = $index) {
        @let good = stat.lowerIsBetter ? stat.delta <= 0 : stat.delta >= 0;
        <article
          class="group relative overflow-hidden rounded-xl border bg-card p-5 text-card-foreground shadow-card transition-[box-shadow,translate] duration-(--duration-base) ease-out hover:-translate-y-0.5 hover:shadow-card-hover"
          [style.animation]="'arc-rise var(--duration-slow) var(--ease-out) both'"
          [style.animation-delay]="i * 60 + 'ms'"
        >
          <div class="flex items-center justify-between gap-2">
            <h3 class="text-sm font-medium text-muted-foreground">{{ stat.label }}</h3>
            <span
              class="inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums"
              [class]="good ? 'bg-success-soft text-success' : 'bg-danger-soft text-danger'"
            >
              <svg viewBox="0 0 12 12" class="size-3" aria-hidden="true"
                   [class.rotate-180]="stat.delta < 0">
                <path d="M6 2.5 9.5 7h-7z" fill="currentColor" />
              </svg>
              <span class="sr-only">{{ stat.delta < 0 ? 'Down' : 'Up' }}</span>
              {{ formatDelta(stat.delta) }}
            </span>
          </div>

          <p class="mt-3 text-3xl font-semibold tracking-tight">
            <arc-count-up [value]="stat.value" [format]="stat.format ?? 'number'" />
          </p>

          <arc-sparkline
            class="mt-4 h-10"
            [points]="stat.trend"
            [tone]="good ? 'success' : 'danger'"
          />
        </article>
      } @empty {
        <p class="col-span-full rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          No metrics yet.
        </p>
      }
    </div>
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
  /** Selected period (two-way bindable). Listen to `periodChange` to refetch. */
  readonly period = model<P>();

  private readonly pct = new Intl.NumberFormat('en-US', {
    style: 'percent',
    maximumFractionDigits: 1,
  });

  protected formatDelta(d: number) {
    return this.pct.format(Math.abs(d));
  }
}
