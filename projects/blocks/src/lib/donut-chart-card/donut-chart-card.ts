import { ChangeDetectionStrategy, Component, computed, input, model, signal } from '@angular/core';
import { ArcCountUp, ArcMetricDelta, HlmSkeletonImports, type NumberFormat } from '@arc-ng/ui';

export interface DonutSlice {
  /** Stable unique slice id. */
  readonly id: string;
  /** Visible category name. */
  readonly label: string;
  /** Non-negative value for the slice. */
  readonly value: number;
  /** Optional short note shown beside the label. */
  readonly note?: string;
}

interface ComputedArc {
  readonly id: string;
  readonly label: string;
  readonly value: number;
  readonly note?: string;
  readonly share: string;
  readonly start: number;
  readonly length: number;
  readonly color: string;
  readonly midX: number;
  readonly midY: number;
}

/**
 * Block: Donut Chart Card (free)
 * How a whole is split, as a ring and a list. Point at a slice or its row, or tap it, to see its
 * share in the middle. The list always shows every number, so nothing depends on pointing.
 *
 * @example
 * <arc-donut-chart-card
 *   title="Revenue by plan"
 *   valueFormat="currency"
 *   [slices]="slices()"
 *   [(activeId)]="plan" />
 */
@Component({
  selector: 'arc-donut-chart-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCountUp, ArcMetricDelta, HlmSkeletonImports],
  host: { class: '@container block min-w-0' },
  template: `
    <article class="flex h-full flex-col rounded-xl border border-border bg-card p-4 text-card-foreground shadow-panel @xl:p-5">
      <header class="mb-4">
        <h2 class="text-sm font-semibold">{{ title() }}</h2>
        @if (description()) {
          <p class="mt-0.5 text-sm text-muted-foreground">{{ description() }}</p>
        }
        @if (loading()) {
          <p class="mt-2 text-figure">
            <hlm-skeleton class="inline-block h-7 w-32 align-middle" />
          </p>
        } @else if (total() > 0) {
          <div class="mt-2 flex flex-wrap items-baseline gap-3">
            <arc-count-up
              class="text-figure font-semibold"
              [value]="total()"
              [format]="valueFormat()"
              [currency]="currency()"
              [locale]="locale()"
            />
            @if (delta() !== null) {
              <arc-metric-delta [value]="delta()!" [locale]="locale()" />
            }
          </div>
        }
      </header>

      @if (loading()) {
        <div class="flex flex-col items-center gap-6 @xl:flex-row" role="status" aria-busy="true" aria-label="Loading donut chart">
          <hlm-skeleton class="size-44 shrink-0 rounded-full" />
          <div class="grid w-full flex-1 gap-3">
            @for (row of [1, 2, 3, 4]; track row) {
              <hlm-skeleton class="h-9 w-full rounded-md" />
            }
          </div>
        </div>
      } @else if (total() <= 0) {
        <div class="flex flex-1 flex-col items-center justify-center rounded-md border border-border border-dashed px-4 py-12 text-center">
          <p class="text-sm font-semibold text-foreground">{{ emptyTitle() }}</p>
          <p class="mt-1 text-sm text-muted-foreground">{{ emptyDescription() }}</p>
        </div>
      } @else {
        <div class="flex flex-col items-center gap-6 @xl:flex-row @xl:items-center">
          <div class="relative size-44 shrink-0">
            <svg viewBox="0 0 42 42" class="size-full -rotate-90 fill-none overflow-visible" role="img" [attr.aria-label]="title() + ' breakdown'">
              <circle cx="21" cy="21" r="15.5" stroke-width="4.8" stroke="var(--muted)" />
              @for (arc of arcs(); track arc.id) {
                <circle
                  cx="21"
                  cy="21"
                  r="15.5"
                  pathLength="100"
                  class="transition-[stroke-width,opacity] duration-(--duration-base) ease-standard"
                  [attr.stroke]="arc.color"
                  [attr.stroke-width]="activeId() === arc.id ? 6.4 : 4.8"
                  [attr.stroke-dasharray]="arc.length + ' ' + (100 - arc.length)"
                  [attr.stroke-dashoffset]="-arc.start"
                  [attr.opacity]="activeArc() && activeId() !== arc.id ? 0.28 : 1"
                  (pointerenter)="pointAt($event, arc.id, true)"
                  (pointerleave)="pointAt($event, null)"
                  (pointerup)="tap($event, arc.id)"
                />
              }
            </svg>
            <div class="pointer-events-none absolute inset-0 grid place-content-center px-5 text-center" aria-hidden="true">
              @if (activeArc(); as active) {
                <span class="truncate text-xs text-muted-foreground">{{ active.label }}</span>
                <span class="text-title font-semibold tabular-nums text-foreground">{{ active.share }}</span>
              } @else {
                <span class="text-xs text-muted-foreground">{{ centerLabel() }}</span>
                <span class="text-title font-semibold tabular-nums text-foreground">{{ formatShort(total()) }}</span>
              }
            </div>
            @if (tooltipArc(); as tip) {
              <div
                aria-hidden="true"
                class="pointer-events-none absolute z-20 w-max max-w-52 -translate-x-1/2 rounded-lg border border-border bg-popover px-3 py-2 text-start text-xs text-popover-foreground shadow-popover"
                [class]="tip.midY > 50 ? 'translate-y-2' : '-translate-y-[calc(100%+0.5rem)]'"
                [style.left.%]="tip.midX"
                [style.top.%]="tip.midY"
              >
                <div class="flex items-center gap-2">
                  <span class="size-2 shrink-0 rounded-full" [style.background-color]="tip.color" aria-hidden="true"></span>
                  <span class="font-semibold text-foreground">{{ tip.label }}</span>
                  <span class="ms-auto ps-2 font-semibold tabular-nums text-foreground">{{ tip.share }}</span>
                </div>
                <p class="mt-0.5 tabular-nums text-muted-foreground">{{ formatValue(tip.value) }} of {{ formatValue(total()) }}</p>
                @if (tip.note) {
                  <p class="mt-0.5 text-muted-foreground">{{ tip.note }}</p>
                }
              </div>
            }
          </div>

          <ul class="grid w-full min-w-0 flex-1">
            @for (arc of arcs(); track arc.id) {
              <!-- Rows touch each other, so the middle does not blink on the way from one to the next. -->
              <li
                class="flex min-h-11 items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors duration-(--duration-fast) ease-standard"
                [class.bg-hover]="activeId() === arc.id"
                (pointerenter)="pointAt($event, arc.id)"
                (pointerleave)="pointAt($event, null)"
                (pointerup)="tap($event, arc.id)"
              >
                <span
                  class="size-2.5 shrink-0 rounded-full transition-transform duration-(--duration-fast) ease-standard"
                  [class.scale-125]="activeId() === arc.id"
                  [style.background-color]="arc.color"
                  aria-hidden="true"
                ></span>
                <span class="min-w-0 flex-1">
                  <span class="block truncate font-medium text-foreground">{{ arc.label }}</span>
                  @if (arc.note) {
                    <span class="block truncate text-xs text-muted-foreground">{{ arc.note }}</span>
                  }
                </span>
                <span class="shrink-0 text-end tabular-nums">
                  <span class="block font-medium text-foreground">{{ formatValue(arc.value) }}</span>
                  <span class="block text-xs text-muted-foreground">{{ arc.share }}</span>
                </span>
              </li>
            }
          </ul>
        </div>
      }
    </article>
  `,
})
export class ArcDonutChartCard {
  /** Card heading. */
  readonly title = input('Breakdown');
  /** Optional supporting line under the title. */
  readonly description = input<string>();
  /** Slices of the ring and the list, largest first. There are six colours, so join small ones into `Other`. */
  readonly slices = input.required<readonly DonutSlice[]>();
  /** Number format used for totals and slice values. */
  readonly valueFormat = input<NumberFormat>('number');
  /** ISO currency code when `valueFormat` is `'currency'`. */
  readonly currency = input('USD');
  /** Caption shown inside the ring when no slice is highlighted. */
  readonly centerLabel = input('Total');
  /** Optional change vs previous period (e.g. `0.12` for `+12%`). */
  readonly delta = input<number | null>(null);
  /** BCP 47 locale tag for formatting values. */
  readonly locale = input('en');
  /** Renders skeleton placeholders while data loads. */
  readonly loading = input(false);
  /** Heading shown when there are no positive values. */
  readonly emptyTitle = input('No data yet');
  /** Supporting message shown in the empty state. */
  readonly emptyDescription = input('Values appear here once activity is recorded.');

  /** Id of the highlighted slice, `null` for none (two-way bindable). Follows the pointer. */
  readonly activeId = model<string | null>(null);

  /** The list already shows the numbers, so the box beside the pointer belongs to the ring only. */
  private readonly ringHovered = signal(false);

  protected readonly total = computed(() =>
    this.slices().reduce((sum, slice) => sum + Math.max(0, slice.value), 0),
  );

  protected readonly arcs = computed<readonly ComputedArc[]>(() => {
    const sum = this.total();
    if (sum <= 0) return [];
    let offset = 0;
    return this.slices()
      .filter((slice) => slice.value > 0)
      .map((slice, index) => {
        const rawShare = (slice.value / sum) * 100;
        const start = offset;
        offset += rawShare;
        const midAngle = ((start + rawShare / 2) / 100) * Math.PI * 2 - Math.PI / 2;
        return {
          id: slice.id,
          label: slice.label,
          value: slice.value,
          note: slice.note,
          share: this.formatShare(rawShare / 100),
          start,
          // A thin gap between slices, and a closed ring when there is only one.
          length: rawShare >= 100 ? 100 : Math.max(0.5, rawShare - 0.6),
          color: `var(--chart-${(index % 6) + 1})`,
          // On the outer edge, so the box beside the pointer leaves the middle of the ring free.
          midX: 50 + Math.cos(midAngle) * 50,
          midY: 50 + Math.sin(midAngle) * 44,
        };
      });
  });

  protected readonly activeArc = computed(() => this.arcs().find((arc) => arc.id === this.activeId()) ?? null);
  protected readonly tooltipArc = computed(() => (this.ringHovered() ? this.activeArc() : null));

  protected pointAt(event: PointerEvent, id: string | null, onRing = false): void {
    if (event.pointerType === 'touch') return;
    this.activeId.set(id);
    this.ringHovered.set(onRing);
  }

  /** A finger cannot point, so a tap shows a slice and a second tap hides it. Scrolling is not a tap. */
  protected tap(event: PointerEvent, id: string): void {
    if (event.pointerType !== 'touch') return;
    this.ringHovered.set(false);
    this.activeId.update((current) => (current === id ? null : id));
  }

  /** A small slice says `<1%`, because `0%` would look like nothing. */
  private formatShare(share: number): string {
    const percent = new Intl.NumberFormat(this.locale(), { style: 'percent', maximumFractionDigits: 0 });
    return share < 0.005 ? `<${percent.format(0.01)}` : percent.format(share);
  }

  protected formatValue(value: number): string {
    if (this.valueFormat() === 'currency') {
      return new Intl.NumberFormat(this.locale(), { style: 'currency', currency: this.currency(), maximumFractionDigits: 0 }).format(value);
    }
    if (this.valueFormat() === 'percent') {
      return new Intl.NumberFormat(this.locale(), { style: 'percent', maximumFractionDigits: 1 }).format(value);
    }
    return new Intl.NumberFormat(this.locale(), { maximumFractionDigits: 1 }).format(value);
  }

  protected formatShort(value: number): string {
    if (this.valueFormat() === 'currency') {
      return new Intl.NumberFormat(this.locale(), { style: 'currency', currency: this.currency(), notation: 'compact', maximumFractionDigits: 1 }).format(value);
    }
    return new Intl.NumberFormat(this.locale(), { notation: 'compact', maximumFractionDigits: 1 }).format(value);
  }
}
