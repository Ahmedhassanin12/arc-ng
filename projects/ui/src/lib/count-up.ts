import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';

export type NumberFormat = 'number' | 'currency' | 'percent' | 'compact';

/**
 * Number that tweens to its new value when it changes. The first value shows at once.
 * Respects `prefers-reduced-motion` (jumps straight to the value).
 *
 * @example <arc-count-up [value]="48210" format="currency" />
 */
@Component({
  selector: 'arc-count-up',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'tabular-nums' },
  template: `<span class="sr-only">{{ finalText() }}</span><span aria-hidden="true">{{ text() }}</span>`,
})
export class ArcCountUp {
  /** Target value. */
  readonly value = input.required<number>();
  /** Display format. */
  readonly format = input<NumberFormat>('number');
  /** ISO currency code when `format` is `currency`. */
  readonly currency = input('USD');
  /** Locale used for formatting. */
  readonly locale = input('en-US');
  /** Fixed number of decimal places; overrides the default of `format` (e.g. `2` for `$9.99`). */
  readonly fractionDigits = input<number>();
  /** Tween duration in ms. */
  readonly duration = input(240);

  /** Value of the running tween, or null when at rest. */
  private readonly tweened = signal<number | null>(null);
  private previous?: number;
  private frame = 0;

  private readonly formatter = computed(() => {
    const f = this.format();
    const opts: Intl.NumberFormatOptions =
      f === 'currency'
        ? { style: 'currency', currency: this.currency(), maximumFractionDigits: 0 }
        : f === 'percent'
          ? { style: 'percent', maximumFractionDigits: 1 }
          : f === 'compact'
            ? { notation: 'compact', maximumFractionDigits: 1 }
            : { maximumFractionDigits: 0 };
    const digits = this.fractionDigits();
    if (digits !== undefined) {
      opts.minimumFractionDigits = digits;
      opts.maximumFractionDigits = digits;
    }
    return new Intl.NumberFormat(this.locale(), opts);
  });

  protected readonly text = computed(() => this.formatter().format(this.tweened() ?? this.value()));
  protected readonly finalText = computed(() => this.formatter().format(this.value()));

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      if (typeof cancelAnimationFrame !== 'undefined') cancelAnimationFrame(this.frame);
    });

    effect(() => {
      const to = this.value();
      untracked(() => {
        if (this.tweened() !== null || this.previous !== undefined) {
          this.animate(this.tweened() ?? this.previous ?? to, to, this.duration());
        }
        this.previous = to;
      });
    });
  }

  private animate(from: number, to: number, duration: number) {
    if (typeof cancelAnimationFrame !== 'undefined') cancelAnimationFrame(this.frame);
    const reduce =
      typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const noRaf =
      typeof requestAnimationFrame === 'undefined' || typeof performance === 'undefined';
    if (reduce || noRaf || duration <= 0 || from === to) {
      this.tweened.set(null);
      return;
    }
    this.tweened.set(from);
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 4); // easeOutQuart
      this.tweened.set(t < 1 ? from + (to - from) * eased : null);
      if (t < 1) this.frame = requestAnimationFrame(step);
    };
    this.frame = requestAnimationFrame(step);
  }
}
