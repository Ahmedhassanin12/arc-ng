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
export type CountUpMode = 'tween' | 'roll';

interface RollChar {
  char: string;
  changed: boolean;
  trackKey: string;
}

/**
 * Number that tweens (or rolls changed digits vertically) to its new value when it changes.
 * The first value shows at once. Respects `prefers-reduced-motion` (jumps straight to the value).
 *
 * @example <arc-count-up [value]="48210" format="currency" />
 */
@Component({
  selector: 'arc-count-up',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'tabular-nums' },
  template: `
    <span class="sr-only">{{ finalText() }}</span>
    @if (mode() === 'roll') {
      <span aria-hidden="true" class="inline-flex items-baseline">
        @for (item of rollChars(); track item.trackKey) {
          @if (item.changed && rollDirection(); as dir) {
            <span class="inline-block overflow-hidden align-bottom">
              <span
                class="inline-block"
                [style.animation-name]="dir === 'up' ? 'arc-digit-up' : 'arc-digit-down'"
                [style.animation-duration.ms]="duration()"
                [style.animation-timing-function]="'var(--ease-standard)'"
                [style.animation-fill-mode]="'both'"
              >{{ item.char }}</span>
            </span>
          } @else {
            <span>{{ item.char }}</span>
          }
        }
      </span>
    } @else {
      <span aria-hidden="true">{{ text() }}</span>
    }
  `,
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
  /** Animation style when the number changes: `tween` interpolates numbers, `roll` slides changed digits vertically. */
  readonly mode = input<CountUpMode>('tween');

  /** Value of the running tween, or null when at rest. */
  private readonly tweened = signal<number | null>(null);
  private readonly _rollVersion = signal(0);
  private readonly _prevChars = signal<string[]>([]);
  protected readonly rollDirection = signal<'up' | 'down' | null>(null);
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

  protected readonly rollChars = computed<RollChar[]>(() => {
    const chars = [...this.finalText()];
    const prev = this._prevChars();
    const version = this._rollVersion();
    const dir = this.rollDirection();
    return chars.map((char, i) => {
      const fromRight = chars.length - i;
      const prevIdx = prev.length - fromRight;
      const prevChar = prevIdx >= 0 ? prev[prevIdx] : undefined;
      const changed = Boolean(dir && version > 0 && /\d/.test(char) && prevChar !== char);
      return {
        char,
        changed,
        trackKey: changed ? `${fromRight}-${version}` : `s-${fromRight}`,
      };
    });
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      if (typeof cancelAnimationFrame !== 'undefined') cancelAnimationFrame(this.frame);
    });

    effect(() => {
      const to = this.value();
      const mode = this.mode();
      const formatted = this.formatter().format(to);
      untracked(() => {
        if (mode === 'roll') {
          if (typeof cancelAnimationFrame !== 'undefined') cancelAnimationFrame(this.frame);
          this.tweened.set(null);
          const reduce =
            typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
          if (this.previous !== undefined && to !== this.previous && !reduce && this.duration() > 0) {
            this._prevChars.set([...this.formatter().format(this.previous)]);
            this.rollDirection.set(to > this.previous ? 'up' : 'down');
            this._rollVersion.update((v) => v + 1);
          } else {
            this.rollDirection.set(null);
            this._prevChars.set([...formatted]);
          }
          this.previous = to;
          return;
        }

        if (this.tweened() !== null || this.previous !== undefined) {
          this.animate(this.tweened() ?? this.previous ?? to, to, this.duration());
        }
        this._prevChars.set([...formatted]);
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
