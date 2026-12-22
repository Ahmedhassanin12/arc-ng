import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { HlmBadgeImports } from '@arc-ng/ui/badge';

/** Rounds a fractional delta to the precision shown as a percentage. */
export function roundMetricDelta(value: number, maxFractionDigits = 1): number {
  const factor = 10 ** (maxFractionDigits + 2);
  return (Math.sign(value) * Math.round(Math.abs(value) * factor)) / factor;
}

/**
 * Domain-specific KPI badge displaying a formatted percentage delta with
 * semantic polarity (`lowerIsBetter`), directional indicator, and screen-reader
 * direction label. Composes `HlmBadge` and token status utilities.
 *
 * @example
 * <arc-metric-delta [value]="0.126" />
 * <arc-metric-delta [value]="-0.06" [lowerIsBetter]="true" />
 */
@Component({
  selector: 'arc-metric-delta',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmBadgeImports],
  host: { class: 'inline-flex' },
  template: `
    <span
      hlmBadge
      variant="secondary"
      class="gap-1 border-transparent px-2 py-0.5 text-xs font-semibold tabular-nums"
      [class]="toneClass()"
      [attr.data-direction]="direction()"
    >
      @if (direction() !== 'flat') {
        <svg
          viewBox="0 0 12 12"
          class="size-3 shrink-0"
          [class.rotate-180]="direction() === 'down'"
          aria-hidden="true"
        >
          <path d="M6 2.5 9.5 7h-7z" fill="currentColor" />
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
    if (positive === null) return 'bg-muted text-muted-foreground';
    return positive ? 'bg-success-soft text-success' : 'bg-danger-soft text-danger';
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
