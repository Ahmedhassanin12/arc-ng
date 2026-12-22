import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { ArcCountUp, ArcMetricDelta, HlmButtonImports, HlmCardImports } from '@arc-ng/ui';

export interface BarChartDatum {
  readonly id: string;
  readonly label: string;
  readonly current: number;
  readonly previous?: number;
}

const DEMO_MONTHS: readonly BarChartDatum[] = [
  { id: 'aug', label: 'Aug', current: 18200, previous: 15100 },
  { id: 'sep', label: 'Sep', current: 21700, previous: 17900 },
  { id: 'oct', label: 'Oct', current: 20400, previous: 19800 },
  { id: 'nov', label: 'Nov', current: 26900, previous: 21300 },
  { id: 'dec', label: 'Dec', current: 31500, previous: 24600 },
];

/**
 * Independently authored demo-only preview for the `bar-chart-card` docs page and templates.
 * Isolated from the private Pro `ArcBarChartCard` implementation.
 */
@Component({
  selector: 'app-demo-bar-chart-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCountUp, ArcMetricDelta, HlmButtonImports, HlmCardImports],
  host: { class: 'block min-w-0' },
  template: `
    <section hlmCard class="shadow-card">
      <div class="flex flex-wrap items-start justify-between gap-3 px-6">
        <div>
          <h2 hlmCardTitle>{{ title() }}</h2>
          <p hlmCardDescription>{{ description() }}</p>
          <p class="mt-2 flex items-center gap-2">
            <arc-count-up class="text-2xl font-semibold" [value]="total()" format="currency" />
            <arc-metric-delta [value]="change()" />
          </p>
        </div>
        <button
          hlmBtn
          type="button"
          variant="outline"
          size="xs"
          [attr.aria-pressed]="compare()"
          (click)="compare.set(!compare())"
        >
          Compare with {{ previousLabel() }}
        </button>
      </div>

      <div hlmCardContent>
        <ul class="mb-3 flex gap-4 text-xs text-muted-foreground" aria-label="Legend">
          @if (compare()) {
            <li class="flex items-center gap-1.5">
              <span class="size-2.5 rounded-sm bg-muted-foreground/40" aria-hidden="true"></span>{{ previousLabel() }}
            </li>
          }
          <li class="flex items-center gap-1.5">
            <span class="size-2.5 rounded-sm bg-primary" aria-hidden="true"></span>{{ currentLabel() }}
          </li>
        </ul>

        <div class="flex h-52 border-b">
          @for (bar of bars(); track bar.id) {
            <button
              type="button"
              class="flex h-full min-w-0 flex-1 items-end justify-center gap-0.5 rounded-t-md outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring"
              [attr.aria-label]="bar.summary"
              (mouseenter)="picked.set(bar.id)"
              (focus)="picked.set(bar.id)"
              (click)="picked.set(bar.id)"
            >
              @if (compare()) {
                <span
                  class="w-1/4 max-w-6 rounded-t bg-muted-foreground/40 transition-[height] duration-(--duration-base) ease-out"
                  [style.height.%]="bar.previousHeight"
                ></span>
              }
              <span
                class="w-1/4 max-w-6 rounded-t bg-primary transition-[height] duration-(--duration-base) ease-out"
                [style.height.%]="bar.currentHeight"
              ></span>
            </button>
          }
        </div>
        <div class="mt-2 flex text-center text-xs text-muted-foreground" aria-hidden="true">
          @for (bar of bars(); track bar.id) {
            <span class="flex-1">{{ bar.label }}</span>
          }
        </div>
        <p class="mt-3 text-sm text-muted-foreground">{{ detail() }}</p>
      </div>
    </section>
  `,
})
export class DemoBarChartCard {
  /** Card heading. */
  readonly title = input('Monthly revenue');
  /** Supporting text under the heading. */
  readonly description = input('This year against last year.');
  /** Months to draw. */
  readonly data = input<readonly BarChartDatum[]>(DEMO_MONTHS);
  /** Legend text for the current period. */
  readonly currentLabel = input('2026');
  /** Legend text for the comparison period. */
  readonly previousLabel = input('2025');

  protected readonly compare = signal(true);
  protected readonly picked = signal<string | null>(null);

  protected readonly total = computed(() => this.data().reduce((sum, d) => sum + d.current, 0));
  protected readonly change = computed(() => {
    const before = this.data().reduce((sum, d) => sum + (d.previous ?? 0), 0);
    return before === 0 ? 0 : this.total() / before - 1;
  });

  protected readonly bars = computed(() => {
    const top = Math.max(1, ...this.data().flatMap((d) => [d.current, d.previous ?? 0])) * 1.1;
    const money = (value: number) => '$' + value.toLocaleString('en-US');
    return this.data().map((d) => ({
      id: d.id,
      label: d.label,
      currentHeight: (d.current / top) * 100,
      previousHeight: ((d.previous ?? 0) / top) * 100,
      summary:
        `${d.label}: ${this.currentLabel()} ${money(d.current)}` +
        (d.previous === undefined ? '' : `, ${this.previousLabel()} ${money(d.previous)}`),
    }));
  });

  protected readonly detail = computed(
    () => this.bars().find((bar) => bar.id === this.picked())?.summary ?? 'Point at a month to see its values.',
  );
}
