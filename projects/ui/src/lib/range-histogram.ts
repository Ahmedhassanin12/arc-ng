import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  LOCALE_ID,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';

/** Digits after the point, also for numbers such as `1e-7`. */
function decimals(value: number): number {
  const [digits, exponent] = String(value).toLowerCase().split('e');
  return Math.min(20, Math.max(0, (digits.split('.')[1]?.length ?? 0) - Number(exponent ?? 0)));
}

/** Words of the range histogram, for other languages. */
export interface RangeHistogramLabels {
  /** The chosen range, with both numbers already written out. */
  readonly range: (from: string, to: string) => string;
  /** Accessible name of the lower handle. */
  readonly minimum: (label: string) => string;
  /** Accessible name of the upper handle. */
  readonly maximum: (label: string) => string;
  /** Shown when there are no bars. */
  readonly empty: string;
}

const LABELS: RangeHistogramLabels = {
  range: (from, to) => `${from} to ${to}`,
  minimum: (label) => `${label} minimum`,
  maximum: (label) => `${label} maximum`,
  empty: 'No distribution data available.',
};

/**
 * Interactive range slider backed by a bar histogram distribution.
 * Clicking a bar snaps the nearest handle; both thumbs support pointer drag and keyboard control.
 *
 * @example
 * <arc-range-histogram
 *   label="Nightly rate"
 *   prefix="$"
 *   [bins]="[4, 9, 14, 22, 30, 26, 18, 12, 7, 5]"
 *   [min]="0"
 *   [max]="500"
 *   [step]="25"
 *   [(value)]="priceRange" />
 */
@Component({
  selector: 'arc-range-histogram',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0 select-none' },
  template: `
    <div class="overflow-hidden rounded-lg border border-border bg-card p-4 shadow-panel">
      <div class="mb-4 flex flex-wrap items-baseline justify-between gap-2 text-sm">
        <span class="font-medium text-foreground">{{ label() }}</span>
        <span class="font-medium text-foreground tabular-nums">
          {{ words().range(format(range()[0]), format(range()[1])) }}
        </span>
      </div>

      @if (normalizedBins().length === 0) {
        <p class="py-6 text-center text-sm text-muted-foreground">{{ words().empty }}</p>
      } @else {
        <!-- Histogram bars: bars inside [start, end] highlight with primary. -->
        <div class="flex h-20 items-end gap-0.5" aria-hidden="true">
          @for (bin of normalizedBins(); track $index) {
            <button
              type="button"
              tabindex="-1"
              class="min-w-0 flex-1 cursor-pointer rounded-t-xs transition-colors duration-(--duration-fast) hover:opacity-85 active:opacity-70"
              [class]="bin.active ? 'bg-primary' : 'bg-accent'"
              [style.height.%]="bin.percent"
              [disabled]="disabled()"
              (click)="selectBin($index)"
            ></button>
          }
        </div>

        <!-- Dual-thumb accessible track -->
        <div
          #track
          class="relative mt-2 h-6 touch-none"
          [class.opacity-50]="disabled()"
          (pointermove)="onPointerMove($event)"
          (pointerup)="onPointerUp($event)"
          (pointercancel)="onPointerUp($event)"
        >
          <div class="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-accent"></div>
          <div
            class="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-primary transition-[inset-inline-start,width] duration-(--duration-fast)"
            [style.inset-inline-start.%]="startPercent()"
            [style.width.%]="endPercent() - startPercent()"
          ></div>

          <button
            #thumb
            type="button"
            role="slider"
            class="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full border-2 border-primary bg-card shadow-panel outline-none transition-transform duration-(--duration-fast) hover:bg-hover active:scale-110 focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed rtl:translate-x-1/2 pointer-coarse:size-6 pointer-coarse:after:absolute pointer-coarse:after:-inset-3"
            [style.inset-inline-start.%]="startPercent()"
            [attr.aria-label]="words().minimum(label())"
            [attr.aria-valuemin]="min()"
            [attr.aria-valuemax]="range()[1]"
            [attr.aria-valuenow]="range()[0]"
            [attr.aria-valuetext]="format(range()[0])"
            [disabled]="disabled()"
            (pointerdown)="startDrag(0, $event)"
            (keydown)="onKeydown(0, $event)"
          ></button>

          <button
            #thumb
            type="button"
            role="slider"
            class="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full border-2 border-primary bg-card shadow-panel outline-none transition-transform duration-(--duration-fast) hover:bg-hover active:scale-110 focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed rtl:translate-x-1/2 pointer-coarse:size-6 pointer-coarse:after:absolute pointer-coarse:after:-inset-3"
            [style.inset-inline-start.%]="endPercent()"
            [attr.aria-label]="words().maximum(label())"
            [attr.aria-valuemin]="range()[0]"
            [attr.aria-valuemax]="max()"
            [attr.aria-valuenow]="range()[1]"
            [attr.aria-valuetext]="format(range()[1])"
            [disabled]="disabled()"
            (pointerdown)="startDrag(1, $event)"
            (keydown)="onKeydown(1, $event)"
          ></button>
        </div>

        <div class="mt-1 flex justify-between text-xs text-muted-foreground tabular-nums">
          <span>{{ format(min()) }}</span>
          <span>{{ format(max()) }}</span>
        </div>
      }
    </div>
  `,
})
export class ArcRangeHistogram {
  /** Non-negative bar heights representing the distribution across `[min, max]`. */
  readonly bins = input.required<readonly number[]>();
  /** Minimum selectable value. */
  readonly min = input(0);
  /** Maximum selectable value. */
  readonly max = input(100);
  /** Increment step size. */
  readonly step = input(1);
  /** Selected `[start, end]` range (two-way bindable). */
  readonly value = model<readonly [number, number]>([20, 80]);
  /** Heading and accessible group label. */
  readonly label = input('Range');
  /** Optional prefix shown before formatted numbers (e.g. `'$'`). */
  readonly prefix = input('');
  /** Optional suffix shown after formatted numbers (e.g. `' ms'`). */
  readonly suffix = input('');
  /** Language to write numbers in. The language of the app when left out. */
  readonly locale = input<string>();
  /** Your own words, for example in another language. */
  readonly labels = input<Partial<RangeHistogramLabels>>({});
  /** Disables dragging, bar selection, and keyboard adjustments. */
  readonly disabled = input(false, { transform: booleanAttribute });

  private readonly appLocale = inject(LOCALE_ID);
  protected readonly words = computed<RangeHistogramLabels>(() => ({ ...LABELS, ...this.labels() }));
  private readonly track = viewChild<ElementRef<HTMLElement>>('track');
  private readonly thumbs = viewChildren<ElementRef<HTMLElement>>('thumb');
  /** The handle being dragged. `'either'` while both are on one value and the direction is unknown. */
  private readonly draggingThumb = signal<0 | 1 | 'either' | null>(null);

  protected readonly range = computed<readonly [number, number]>(() => {
    const [rawA, rawB] = this.value();
    const lo = this.clamp(Math.min(rawA, rawB));
    const hi = this.clamp(Math.max(rawA, rawB));
    return [lo, hi];
  });

  /** Decimals a value can have, so that 0.1 + 0.2 stays 0.3. */
  private readonly digits = computed(() => Math.max(decimals(this.step()), decimals(this.min())));

  protected readonly startPercent = computed(() => this.toPercent(this.range()[0]));
  protected readonly endPercent = computed(() => this.toPercent(this.range()[1]));

  protected readonly normalizedBins = computed(() => {
    const raw = this.bins();
    if (raw.length === 0) return [];
    const peak = Math.max(0, ...raw) || 1;
    const span = Math.max(0, this.max() - this.min());
    const binWidth = span / raw.length;
    const [start, end] = this.range();
    return raw.map((val, i) => {
      const clampedVal = Math.max(0, val);
      const mid = this.min() + (i + 0.5) * binWidth;
      return {
        percent: clampedVal === 0 ? 4 : Math.max(10, Math.round((clampedVal / peak) * 100)),
        active: mid >= start && mid <= end,
      };
    });
  });

  protected format(val: number): string {
    return `${this.prefix()}${val.toLocaleString(this.locale() ?? this.appLocale, { maximumFractionDigits: Math.max(3, this.digits()) })}${this.suffix()}`;
  }

  protected selectBin(index: number): void {
    if (this.disabled()) return;
    const count = this.bins().length;
    if (count === 0) return;
    const target = this.snap(this.min() + ((index + 0.5) / count) * (this.max() - this.min()));
    this.setThumb(this.nearest(target), target);
  }

  protected startDrag(pressed: 0 | 1, event: PointerEvent): void {
    if (this.disabled()) return;
    event.preventDefault();
    const [start, end] = this.range();
    const at = this.valueAt(event);
    // Close together, one handle covers the other, so the pointer takes the nearest.
    this.draggingThumb.set(start === end ? 'either' : at === null ? pressed : this.nearest(at));
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
  }

  protected onPointerMove(event: PointerEvent): void {
    let thumb = this.draggingThumb();
    if (thumb === null || this.disabled()) return;
    const at = this.valueAt(event);
    if (at === null) return;
    const target = this.snap(at);
    if (thumb === 'either') {
      if (target === this.range()[0]) return;
      thumb = this.nearest(target);
      this.draggingThumb.set(thumb);
    }
    this.setThumb(thumb, target);
  }

  protected onPointerUp(event: PointerEvent): void {
    const thumb = this.draggingThumb();
    if (thumb === null) return;
    this.draggingThumb.set(null);
    // The arrow keys go on with the handle that moved, which may not be the one that was pressed.
    if (thumb !== 'either') this.thumbs()[thumb]?.nativeElement.focus();
    try {
      (event.target as HTMLElement).releasePointerCapture?.(event.pointerId);
    } catch {
      // Capture may already have been released.
    }
  }

  protected onKeydown(thumb: 0 | 1, event: KeyboardEvent): void {
    if (this.disabled()) return;
    const rtl = getComputedStyle(event.currentTarget as HTMLElement).direction === 'rtl';
    const step = Math.max(0.0001, this.step());
    const current = this.range()[thumb];
    const [inc, dec] = rtl ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
    let next: number | null = null;
    if (event.key === inc || event.key === 'ArrowUp') next = current + step;
    else if (event.key === dec || event.key === 'ArrowDown') next = current - step;
    else if (event.key === 'PageUp') next = current + step * 5;
    else if (event.key === 'PageDown') next = current - step * 5;
    else if (event.key === 'Home') next = thumb === 0 ? this.min() : this.range()[0];
    else if (event.key === 'End') next = thumb === 1 ? this.max() : this.range()[1];
    if (next === null) return;
    event.preventDefault();
    this.setThumb(thumb, this.snap(next));
  }

  /** The value under the pointer, or `null` while the track has no size. */
  private valueAt(event: PointerEvent): number | null {
    const el = this.track()?.nativeElement;
    const rect = el?.getBoundingClientRect();
    if (!el || !rect || rect.width <= 0) return null;
    const rtl = getComputedStyle(el).direction === 'rtl';
    const ratio = rtl ? (rect.right - event.clientX) / rect.width : (event.clientX - rect.left) / rect.width;
    return this.min() + Math.max(0, Math.min(1, ratio)) * (this.max() - this.min());
  }

  /** The handle to move to `target`. When both are equally far, the one that can go that way. */
  private nearest(target: number): 0 | 1 {
    const [start, end] = this.range();
    const difference = Math.abs(target - start) - Math.abs(target - end);
    return difference < 0 || (difference === 0 && target <= end) ? 0 : 1;
  }

  private setThumb(thumb: 0 | 1, raw: number): void {
    const [start, end] = this.range();
    if (thumb === 0) {
      this.value.set([Math.min(this.clamp(raw), end), end]);
    } else {
      this.value.set([start, Math.max(this.clamp(raw), start)]);
    }
  }

  private toPercent(val: number): number {
    const span = this.max() - this.min();
    return span <= 0 ? 0 : ((val - this.min()) / span) * 100;
  }

  private snap(val: number): number {
    const step = Math.max(0.0001, this.step());
    const snapped = Math.round((val - this.min()) / step) * step + this.min();
    return this.clamp(Number(snapped.toFixed(this.digits())));
  }

  private clamp(val: number): number {
    return Math.max(this.min(), Math.min(this.max(), val));
  }
}
