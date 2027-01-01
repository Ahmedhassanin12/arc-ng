import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { ArcCountUp, ArcMetricDelta, HlmSkeletonImports, type NumberFormat } from '@arc-ng/ui';

export interface BarChartDatum {
  /** Stable unique bar group id. */
  readonly id: string;
  /** Short category label shown beneath the bars. */
  readonly label: string;
  /** Current period value. A negative one hangs below the zero line. */
  readonly current: number;
  /** Optional previous period value for comparison. */
  readonly previous?: number;
}

/**
 * Block: Bar Chart Card (free)
 * Grouped vertical bar chart comparing current vs previous period with a labelled scale,
 * total and change, tooltips, and click selection. The previous period's name hides its bars.
 *
 * @example
 * <arc-bar-chart-card
 *   title="Monthly revenue"
 *   [data]="monthlyData()"
 *   [(showComparison)]="compare"
 *   (barSelect)="onSelectMonth($event)" />
 */
@Component({
  selector: 'arc-bar-chart-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCountUp, ArcMetricDelta, HlmSkeletonImports],
  host: { class: '@container block min-w-0' },
  template: `
    <article class="flex h-full flex-col rounded-lg shadow-panel border border-border bg-card p-4 text-card-foreground @xl:p-5">
      <header class="mb-4">
        <h2 class="text-sm font-semibold">{{ title() }}</h2>
        @if (description()) {
          <p class="mt-0.5 text-sm text-muted-foreground">
            {{ description() }}
          </p>
        }
        @if (loading()) {
          <p class="mt-2 text-figure">
            <hlm-skeleton class="inline-block h-7 w-32 align-middle" />
          </p>
        } @else if (data().length > 0) {
          <div class="mt-2 flex flex-wrap items-baseline gap-3">
            <arc-count-up
              class="text-figure font-semibold"
              [value]="totals().current"
              [format]="valueFormat()"
              [currency]="currency()"
              [fractionDigits]="totalFractionDigits()"
              [locale]="locale()"
            />
            @if (totals().delta !== null) {
              <arc-metric-delta [value]="totals().delta!" [locale]="locale()" />
            }
          </div>
        }
      </header>

      @if (loading()) {
        <div role="status" aria-busy="true" aria-label="Loading bar chart">
          <hlm-skeleton class="w-full" [style.height.px]="height() + 60" />
        </div>
      } @else if (data().length === 0) {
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
        <!-- Legend; the previous period's name shows or hides its bars -->
        <div class="mb-3 flex flex-wrap items-center gap-2 text-sm">
          <span class="inline-flex items-center gap-2 pe-2">
            <span class="size-2.5 rounded-xs bg-(--chart-1)" aria-hidden="true"></span>
            {{ currentLabel() }}
          </span>
          @if (hasComparison()) {
            <button
              type="button"
              class="cursor-pointer inline-flex items-center gap-2 rounded-md px-2 py-1 outline-none transition-colors duration-(--duration-fast) hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11"
              [class]="showComparison() ? 'text-foreground' : 'text-muted-foreground line-through'"
              [attr.aria-pressed]="showComparison()"
              (click)="showComparison.set(!showComparison())"
            >
              <span
                class="size-2.5 rounded-xs"
                [class]="showComparison() ? 'bg-(--chart-past)' : 'border border-input'"
                aria-hidden="true"
              ></span>
              {{ previousLabel() }}
            </button>
          }
        </div>

        <div
          class="flex flex-1 flex-col justify-end pt-2 ps-13"
          (pointerleave)="activeIndex.set(null)"
        >
          <div class="relative flex items-end" [style.height.px]="height()">
            <!-- Gridlines and their values -->
            @for (tick of ticks(); track tick.percent) {
              <div
                class="pointer-events-none absolute inset-x-0"
                [class]="tick.zero ? 'border-t border-input' : 'border-t border-border'"
                [style.bottom.%]="tick.percent"
                aria-hidden="true"
              >
                <span
                  class="absolute end-full top-0 -translate-y-1/2 pe-2 text-xs text-muted-foreground"
                >
                  {{ tick.label }}
                </span>
              </div>
            }

            @for (datum of data(); track datum.id; let i = $index) {
              <button
                type="button"
                class="cursor-pointer relative flex h-full min-w-0 flex-1 items-end justify-center gap-0.5 px-0.5 outline-none transition-colors duration-(--duration-fast) hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring"
                [attr.aria-label]="barAriaLabel(datum)"
                (pointerenter)="activeIndex.set(i)"
                (focus)="activeIndex.set(i)"
                (blur)="activeIndex.set(null)"
                (click)="barSelect.emit(datum)"
              >
                @if (hasComparison()) {
                  <!-- Keeps its place while hidden, so the other bars stay where they are. -->
                  @let before = bar(datum.previous ?? 0);
                  <span class="relative h-full w-full max-w-5" [class.invisible]="!showComparison()">
                    <span
                      class="absolute inset-x-0 bg-(--chart-past) transition-[height] duration-(--duration-slow) ease-standard"
                      [class]="before.corners"
                      [style.top.%]="before.top"
                      [style.bottom.%]="before.bottom"
                      [style.height.%]="before.height"
                    ></span>
                  </span>
                }
                @let now = bar(datum.current);
                <span class="relative h-full w-full max-w-5">
                  <span
                    class="absolute inset-x-0 bg-(--chart-1) transition-[height] duration-(--duration-slow) ease-standard"
                    [class]="now.corners"
                    [style.top.%]="now.top"
                    [style.bottom.%]="now.bottom"
                    [style.height.%]="now.height"
                  ></span>
                </span>
              </button>
            }

            <!-- Hover / focus tooltip -->
            @if (activeDatum(); as ad) {
              <div
                class="pointer-events-none absolute top-0 z-20 w-max min-w-40 rounded-md border border-border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-popover"
                [style.inset-inline-start.%]="ad.startPercent"
                [style.inset-inline-end.%]="ad.endPercent"
                [style.margin-inline.px]="8"
              >
                <p class="text-xs text-muted-foreground">
                  {{ ad.datum.label }}
                </p>
                <div class="mt-1 grid gap-1">
                  <p class="flex items-center justify-between gap-6">
                    <span class="flex items-center gap-2">
                      <span class="size-2 rounded-xs bg-(--chart-1)" aria-hidden="true"></span>
                      {{ currentLabel() }}
                    </span>
                    <span class="font-semibold">{{ formatValue(ad.datum.current) }}</span>
                  </p>
                  @if (showComparison() && ad.datum.previous !== undefined) {
                    <p class="flex items-center justify-between gap-6">
                      <span class="flex items-center gap-2">
                        <span class="size-2 rounded-xs bg-(--chart-past)" aria-hidden="true"></span>
                        {{ previousLabel() }}
                      </span>
                      <span class="font-semibold">{{ formatValue(ad.datum.previous) }}</span>
                    </p>
                    @if (ad.delta !== null) {
                      <arc-metric-delta class="mt-0.5" [value]="ad.delta" [locale]="locale()" />
                    }
                  }
                </div>
              </div>
            }
          </div>

          <!-- X-axis labels -->
          <div class="mt-2 flex text-center text-xs text-muted-foreground" aria-hidden="true">
            @for (datum of data(); track datum.id) {
              <span class="min-w-0 flex-1 truncate">{{ datum.label }}</span>
            }
          </div>
        </div>
      }
    </article>
  `,
})
export class ArcBarChartCard {
  /** Card title. */
  readonly title = input('Monthly comparison');
  /** Optional sub-heading. */
  readonly description = input<string>();
  /** Bar groups to render. */
  readonly data = input.required<readonly BarChartDatum[]>();
  /** Legend label for the current period bars. */
  readonly currentLabel = input('Current period');
  /** Legend label for the previous period bars. */
  readonly previousLabel = input('Previous period');
  /** Number format for total KPI, tooltips, and labels. */
  readonly valueFormat = input<NumberFormat>('currency');
  /** ISO currency code when using `currency` format. */
  readonly currency = input('USD');
  /** Locale used for formatting. */
  readonly locale = input('en-US');
  /** Chart plot height in px. */
  readonly height = input(220);
  /** Displays skeleton placeholders when `true`. */
  readonly loading = input(false);
  /** Heading shown when `data` is empty. */
  readonly emptyTitle = input('No comparison data');
  /** Supporting message shown when `data` is empty. */
  readonly emptyDescription = input('Add data points to compare periods.');

  /** Toggles display of previous-period comparison bars (two-way bindable). */
  readonly showComparison = model(true);

  /** Emitted when a user clicks a bar group. */
  readonly barSelect = output<BarChartDatum>();

  protected readonly activeIndex = signal<number | null>(null);

  protected readonly hasComparison = computed(() =>
    this.data().some((d) => d.previous !== undefined),
  );

  /** The scale covers hidden bars too, so nothing moves when they are hidden. */
  protected readonly axis = computed(() => {
    const values = this.data().flatMap((d) => [d.current, d.previous ?? 0]);
    const top = Math.max(0, ...values);
    const bottom = Math.min(0, ...values);
    const step = this.niceStep(top - bottom);
    // Whole steps above and below zero, so zero always has a line.
    const below = Math.ceil(-bottom / step);
    const above = Math.max(below ? 0 : 1, Math.ceil(top / step));
    return { step, below, above, span: (above + below) * step };
  });

  protected readonly ticks = computed(() => {
    const { step, below, above } = this.axis();
    return Array.from({ length: above + below + 1 }, (_, i) => ({
      percent: (i / (above + below)) * 100,
      zero: below > 0 && i === below,
      label: this.axisFmt().format((i - below) * step),
    }));
  });

  protected readonly totals = computed(() => {
    let current = 0;
    let previous = 0;
    let hasPrev = false;
    for (const d of this.data()) {
      current += d.current;
      if (d.previous !== undefined) {
        previous += d.previous;
        hasPrev = true;
      }
    }
    const delta = hasPrev && previous > 0 ? (current - previous) / previous : null;
    return { current, previous, delta };
  });

  protected readonly activeDatum = computed(() => {
    const idx = this.activeIndex();
    const list = this.data();
    if (idx === null || idx < 0 || idx >= list.length) return null;
    const datum = list[idx];
    const delta =
      datum.previous !== undefined && datum.previous > 0
        ? (datum.current - datum.previous) / datum.previous
        : null;
    return {
      datum,
      delta,
      // Beside the bars, on the side with more room.
      startPercent: idx < list.length / 2 ? ((idx + 1) / list.length) * 100 : null,
      endPercent: idx < list.length / 2 ? null : ((list.length - idx) / list.length) * 100,
    };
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

  protected readonly totalFractionDigits = computed(() =>
    this.valueFormat() === 'currency' && !Number.isInteger(this.totals().current) ? 2 : undefined,
  );

  private readonly valueFmt = computed(() => {
    const f = this.valueFormat();
    if (f === 'currency') {
      return this.exactCurrencyFmt().whole;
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

  private readonly axisFmt = computed(
    () =>
      new Intl.NumberFormat(this.locale(), {
        ...(this.valueFormat() === 'percent'
          ? { style: 'percent' }
          : {
              notation: 'compact',
              ...(this.valueFormat() === 'currency' && {
                style: 'currency',
                currency: this.currency(),
              }),
            }),
        maximumFractionDigits: 1,
      } as Intl.NumberFormatOptions),
  );

  /** Where a bar starts and how long it is, in percent of the plot. Small values still show. */
  protected bar(value: number): { readonly top: number | null; readonly bottom: number | null; readonly height: number; readonly corners: string } {
    const { above, below, span } = this.axis();
    const zero = (below / (above + below)) * 100;
    const height = value === 0 ? 0 : Math.max(1, (Math.abs(value) / span) * 100);
    return value < 0
      ? { top: 100 - zero, bottom: null, height, corners: 'rounded-b-sm' }
      : { top: null, bottom: zero, height, corners: 'rounded-t-sm' };
  }

  protected formatValue(value: number): string {
    return this.valueFormat() === 'currency'
      ? this.exactCurrencyFmt()[Number.isInteger(value) ? 'whole' : 'cents'].format(value)
      : this.valueFmt().format(value);
  }

  /** Round distance between axis labels that splits `span` into about three parts. */
  private niceStep(span: number): number {
    if (span <= 0) return 1;
    const magnitude = 10 ** Math.floor(Math.log10(span / 3));
    const factor = [1, 1.5, 2, 2.5, 3, 4, 5, 10].find((n) => n * magnitude >= span / 3) ?? 10;
    return factor * magnitude;
  }

  protected barAriaLabel(datum: BarChartDatum): string {
    const base = `${datum.label}: ${this.currentLabel()} ${this.formatValue(datum.current)}`;
    if (this.hasComparison() && this.showComparison() && datum.previous !== undefined) {
      return `${base}, ${this.previousLabel()} ${this.formatValue(datum.previous)}`;
    }
    return base;
  }
}
