import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Rounds a fractional delta to the precision shown as a percentage. */
export function roundMetricDelta(value: number, maxFractionDigits = 1): number {
  const factor = 10 ** (maxFractionDigits + 2);
  return (Math.sign(value) * Math.round(Math.abs(value) * factor)) / factor;
}

/**
 * Change against the previous period: an arrow for the direction, the percentage,
 * and a colour for good or bad (`lowerIsBetter` flips it). Screen readers hear the direction.
 *
 * @example
 * <arc-metric-delta [value]="0.126" />
 * <arc-metric-delta [value]="-0.06" [lowerIsBetter]="true" />
 */
@Component({
  selector: 'arc-metric-delta',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex' },
  template: `
    <span
      class="inline-flex items-center gap-1 text-sm font-medium tabular-nums"
      data-slot="metric-delta"
      [class]="toneClass()"
      [attr.data-direction]="direction()"
    >
      @if (direction() !== 'flat') {
        <svg
          viewBox="0 0 24 24"
          class="size-4 shrink-0"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path [attr.d]="direction() === 'up' ? 'M7 17 17 7M8 7h9v9' : 'M7 7l10 10M17 8v9H8'" />
        </svg>
      }
      <span class="sr-only">{{ srDirection() }}&ngsp;</span>
      <span>{{ formatted() }}</span>
    </span>
  `,
})
export class ArcMetricDelta {
  /** Fractional delta vs previous period (e.g. `0.126` renders as `12.6%`). */
  readonly value = input.required<number>();
  /** When `true`, negative values are treated as positive/success (e.g. churn, latency). */
  readonly lowerIsBetter = input(false);
  /** BCP-47 locale used for percentage formatting. */
  readonly locale = input('en-US');
  /** Maximum decimal places shown in the percentage string. */
  readonly maxFractionDigits = input(1);

  /** Displayed precision decides the direction, so "0%" is never shown as up or down. */
  private readonly rounded = computed(() =>
    roundMetricDelta(this.value(), this.maxFractionDigits()),
  );

  protected readonly direction = computed<'up' | 'down' | 'flat'>(() => {
    const v = this.rounded();
    if (v > 0) return 'up';
    if (v < 0) return 'down';
    return 'flat';
  });

  protected readonly isPositiveOutcome = computed(() => {
    const v = this.rounded();
    if (v === 0) return null;
    return this.lowerIsBetter() ? v < 0 : v > 0;
  });

  protected readonly toneClass = computed(() => {
    const positive = this.isPositiveOutcome();
    if (positive === null) return 'text-muted-foreground';
    return positive ? 'text-success' : 'text-danger';
  });

  protected readonly srDirection = computed(() => {
    const d = this.direction();
    if (d === 'up') return 'Up';
    if (d === 'down') return 'Down';
    return 'No change';
  });

  protected readonly formatted = computed(() => {
    const formatter = new Intl.NumberFormat(this.locale(), {
      style: 'percent',
      maximumFractionDigits: this.maxFractionDigits(),
    });
    return formatter.format(Math.abs(this.rounded()));
  });
}
