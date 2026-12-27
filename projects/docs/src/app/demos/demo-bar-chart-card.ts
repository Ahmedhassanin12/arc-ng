import { ChangeDetectionStrategy, Component, computed, input, model, output, signal } from '@angular/core';
import { ArcCountUp, ArcMetricDelta, HlmButtonImports, HlmCardImports, HlmSkeletonImports, type NumberFormat } from '@arc-ng/ui';

export interface BarChartDatum {
  readonly id: string;
  readonly label: string;
  readonly current: number;
  readonly previous?: number;
}

const DEMO_MONTHS: readonly BarChartDatum[] = [
  { id: 'aug', label: 'Aug', current: 18200, previous: 15900 },
  { id: 'sep', label: 'Sep', current: 21400, previous: 17300 },
  { id: 'oct', label: 'Oct', current: 20100, previous: 19800 },
  { id: 'nov', label: 'Nov', current: 26800, previous: 21200 },
  { id: 'dec', label: 'Dec', current: 31500, previous: 24600 },
];

/**
 * Independently authored demo-only preview for the `bar-chart-card` docs page and templates.
 * Isolated from the private Pro `ArcBarChartCard` implementation.
 */
@Component({
  selector: 'app-demo-bar-chart-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCountUp, ArcMetricDelta, HlmButtonImports, HlmCardImports, HlmSkeletonImports],
  host: { class: 'block min-w-0' },
  template: `
    <section hlmCard class="h-full">
      <div class="flex flex-wrap items-start justify-between gap-3 px-(--card-spacing)">
        <div>
          <h2 hlmCardTitle class="text-sm font-semibold">{{ title() }}</h2>
          @if (description()) {
            <p hlmCardDescription>{{ description() }}</p>
          }
          @if (!loading() && data().length) {
            <p class="mt-2 flex items-center gap-2">
              <arc-count-up class="text-figure font-semibold" [value]="total()" [format]="valueFormat()" />
              @if (paired()) {
                <arc-metric-delta [value]="change()" />
              }
            </p>
          }
        </div>
        @if (paired() && !loading()) {
          <button hlmBtn type="button" variant="outline" size="xs" [attr.aria-pressed]="showComparison()" (click)="showComparison.set(!showComparison())">
            Show {{ previousLabel() }}
          </button>
        }
      </div>
      <div hlmCardContent class="flex flex-1 flex-col">
        @if (loading()) {
          <div role="status" aria-busy="true" aria-label="Loading the chart"><hlm-skeleton class="w-full" [style.height.px]="height() + 72" /></div>
        } @else if (!data().length) {
          <div class="grid place-content-center rounded-md border border-dashed border-border px-4 text-center text-sm" [style.height.px]="height() + 72">
            <p class="font-medium">{{ emptyTitle() }}</p>
            <p class="mt-1 text-muted-foreground">{{ emptyDescription() }}</p>
          </div>
        } @else {
          @if (paired()) {
            <ul class="mb-3 flex gap-4 text-sm" aria-label="Legend">
              <li class="flex items-center gap-1.5"><span class="size-2.5 rounded-xs bg-(--chart-1)" aria-hidden="true"></span>{{ currentLabel() }}</li>
              <li class="flex items-center gap-1.5" [class.invisible]="!showComparison()"><span class="size-2.5 rounded-xs bg-(--chart-past)" aria-hidden="true"></span>{{ previousLabel() }}</li>
            </ul>
          }
          <!-- Time runs from left to right in every language. -->
          <div dir="ltr">
            <div class="flex border-b border-border" [style.height.px]="height()">
              @for (bar of bars(); track bar.id) {
                <button
                  type="button"
                  class="flex h-full min-w-0 flex-1 cursor-pointer items-end justify-center gap-0.5 rounded-t-md outline-none hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring"
                  [attr.aria-label]="bar.summary"
                  (mouseenter)="picked.set(bar.id)"
                  (focus)="picked.set(bar.id)"
                  (click)="pick(bar.id)"
                >
                  @if (paired()) {
                    <span class="w-1/4 max-w-6 rounded-t-sm bg-(--chart-past)" [class.invisible]="!showComparison()" [style.height.%]="bar.before"></span>
                  }
                  <span class="rounded-t-sm bg-(--chart-1)" [class]="paired() ? 'w-1/4 max-w-6' : 'w-1/2 max-w-9'" [style.height.%]="bar.now"></span>
                </button>
              }
            </div>
            <div class="mt-2 flex text-center text-xs text-muted-foreground" aria-hidden="true">
              @for (bar of bars(); track bar.id) {
                <span class="min-w-0 flex-1 truncate">{{ bar.label }}</span>
              }
            </div>
          </div>
          <p class="mt-3 text-sm text-muted-foreground">{{ detail() }}</p>
        }
      </div>
    </section>
  `,
})
export class DemoBarChartCard {
  /** Card heading. */
  readonly title = input('Monthly revenue');
  /** Supporting text under the heading. */
  readonly description = input<string>();
  /** Bars to draw, in order. */
  readonly data = input<readonly BarChartDatum[]>(DEMO_MONTHS);
  /** Name of the current period. */
  readonly currentLabel = input('2026');
  /** Name of the comparison period. */
  readonly previousLabel = input('2025');
  /** Number format for values. */
  readonly valueFormat = input<NumberFormat>('currency');
  /** Height of the plot in pixels. */
  readonly height = input(208);
  /** Placeholder instead of the chart. */
  readonly loading = input(false);
  /** Heading when there is no data. */
  readonly emptyTitle = input('No chart data');
  /** What to do when there is no data. */
  readonly emptyDescription = input('Data will appear here once it is recorded.');
  /** Shows the comparison bars. */
  readonly showComparison = model(true);

  /** Emits the bar that was pressed. */
  readonly barSelect = output<BarChartDatum>();

  protected readonly picked = signal<string | null>(null);
  protected readonly paired = computed(() => this.data().some((d) => d.previous !== undefined));
  protected readonly total = computed(() => this.data().reduce((sum, d) => sum + d.current, 0));
  protected readonly change = computed(() => {
    const before = this.data().reduce((sum, d) => sum + (d.previous ?? 0), 0);
    return before === 0 ? 0 : this.total() / before - 1;
  });

  protected readonly bars = computed(() => {
    const top = Math.max(1, ...this.data().flatMap((d) => [d.current, d.previous ?? 0])) * 1.1;
    const kind = this.valueFormat();
    const format = new Intl.NumberFormat(
      'en-US',
      kind === 'currency' ? { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } : kind === 'percent' ? { style: 'percent', maximumFractionDigits: 1 } : {},
    );
    return this.data().map((d) => ({
      id: d.id,
      label: d.label,
      now: (d.current / top) * 100,
      before: ((d.previous ?? 0) / top) * 100,
      summary: d.previous === undefined ? `${d.label}: ${format.format(d.current)}` : `${d.label}: ${this.currentLabel()} ${format.format(d.current)}, ${this.previousLabel()} ${format.format(d.previous)}`,
    }));
  });

  protected readonly detail = computed(() => this.bars().find((bar) => bar.id === this.picked())?.summary ?? 'Point at a bar to see its value.');

  protected pick(id: string): void {
    this.picked.set(id);
    this.barSelect.emit(this.data().find((d) => d.id === id)!);
  }
}
