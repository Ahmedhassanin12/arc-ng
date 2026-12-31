import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  booleanAttribute,
  computed,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronsLeftRight, lucideChevronsUpDown } from '@ng-icons/lucide';

/**
 * Interactive before/after comparison slider supporting horizontal or vertical drag, touch,
 * keyboard arrows, and automatic RTL mirroring. Project any two elements with `[before]` and
 * `[after]`. When comparing images, add `draggable="false"` so browser drag does not interfere.
 *
 * @example
 * <arc-compare [(position)]="split" orientation="vertical" beforeLabel="RAW" afterLabel="Graded">
 *   <img before src="/before.jpg" alt="Original photo" draggable="false" class="h-64 w-full object-cover" />
 *   <img after src="/after.jpg" alt="Graded photo" draggable="false" class="h-64 w-full object-cover" />
 * </arc-compare>
 */
@Component({
  selector: 'arc-compare',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon],
  providers: [provideIcons({ lucideChevronsLeftRight, lucideChevronsUpDown })],
  host: { class: 'block min-w-0 select-none' },
  template: `
    <div
      #stage
      class="relative overflow-hidden rounded-lg border border-border bg-card shadow-panel"
      [class.touch-pan-y]="orientation() === 'horizontal'"
      [class.cursor-ew-resize]="!disabled() && orientation() === 'horizontal'"
      [class.cursor-ns-resize]="!disabled() && orientation() === 'vertical'"
      [class.opacity-60]="disabled()"
      (pointerdown)="onStageDown($event)"
      (pointermove)="onPointerMove($event)"
      (pointerup)="onPointerUp($event)"
      (pointercancel)="onPointerCancel($event)"
    >
      <!-- Base (after) layer -->
      <div class="w-full">
        <ng-content select="[after]" />
      </div>

      <!-- Clipped overlay (before) layer -->
      <div
        class="pointer-events-none absolute inset-0"
        [class]="
          orientation() === 'vertical'
            ? '[clip-path:inset(0_0_var(--hidden)_0)]'
            : '[clip-path:inset(0_var(--hidden)_0_0)] rtl:[clip-path:inset(0_0_0_var(--hidden))]'
        "
        [style.--hidden]="100 - clamped() + '%'"
      >
        <ng-content select="[before]" />
      </div>

      @if (beforeLabel()) {
        <span class="pointer-events-none absolute start-3 top-3 rounded-sm border border-border bg-card px-2 py-0.5 text-xs font-medium text-foreground shadow-panel">
          {{ beforeLabel() }}
        </span>
      }
      @if (afterLabel()) {
        <span
          class="pointer-events-none absolute rounded-sm border border-border bg-card px-2 py-0.5 text-xs font-medium text-foreground shadow-panel"
          [class]="orientation() === 'vertical' ? 'start-3 bottom-3' : 'end-3 top-3'"
        >
          {{ afterLabel() }}
        </span>
      }

      <!-- Divider rail and interactive handle -->
      @if (orientation() === 'vertical') {
        <div
          class="pointer-events-none absolute inset-x-0 h-0.5 -translate-y-1/2 bg-primary"
          [style.top.%]="clamped()"
        ></div>
      } @else {
        <div
          class="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-primary rtl:translate-x-1/2"
          [style.inset-inline-start.%]="clamped()"
        ></div>
      }
      <button
        type="button"
        role="slider"
        class="absolute z-10 inline-flex size-8 -translate-x-1/2 -translate-y-1/2 cursor-pointer touch-none items-center justify-center rounded-full border border-outline bg-card text-foreground shadow-popover outline-none transition-transform duration-(--duration-fast) hover:bg-hover active:scale-95 focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:touch-auto pointer-coarse:size-11"
        [class]="orientation() === 'vertical' ? 'left-1/2' : 'top-1/2 rtl:translate-x-1/2'"
        [style.top.%]="orientation() === 'vertical' ? clamped() : null"
        [style.inset-inline-start.%]="orientation() === 'horizontal' ? clamped() : null"
        [attr.aria-label]="label()"
        [attr.aria-orientation]="orientation()"
        aria-valuemin="0"
        aria-valuemax="100"
        [attr.aria-valuenow]="rounded()"
        [attr.aria-valuetext]="rounded() + '%'"
        [disabled]="disabled()"
        (keydown)="onKeydown($event)"
      >
        <ng-icon
          [name]="orientation() === 'vertical' ? 'lucideChevronsUpDown' : 'lucideChevronsLeftRight'"
          class="icon-4"
          aria-hidden="true"
        />
      </button>
    </div>
  `,
})
export class ArcCompare {
  /** Divider split percentage from `0` to `100` (two-way bindable). */
  readonly position = model(50);
  /** Divider axis: `'horizontal'` (left/right) or `'vertical'` (top/bottom). */
  readonly orientation = input<'horizontal' | 'vertical'>('horizontal');
  /** Optional badge label for the before layer (pass `''` to hide). */
  readonly beforeLabel = input('Before');
  /** Optional badge label for the after layer (pass `''` to hide). */
  readonly afterLabel = input('After');
  /** Accessible name for the slider control. */
  readonly label = input('Comparison slider');
  /** Locks the divider in place when `true`. */
  readonly disabled = input(false, { transform: booleanAttribute });

  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly dragging = signal(false);
  /** Where the divider was before this drag. */
  private before = 0;

  protected readonly clamped = computed(() => Math.max(0, Math.min(100, this.position())));
  protected readonly rounded = computed(() => Math.round(this.clamped()));

  protected onStageDown(event: PointerEvent): void {
    if (this.disabled()) return;
    this.dragging.set(true);
    this.before = this.position();
    this.stage().nativeElement.setPointerCapture?.(event.pointerId);
    // A finger may be about to scroll the page, so the divider waits until it moves or lifts.
    if (event.pointerType !== 'touch') this.updateFromPointer(event);
  }

  protected onPointerMove(event: PointerEvent): void {
    if (!this.dragging() || this.disabled()) return;
    this.updateFromPointer(event);
  }

  protected onPointerUp(event: PointerEvent): void {
    if (!this.dragging()) return;
    if (event.pointerType === 'touch') this.updateFromPointer(event);
    this.endDrag(event);
  }

  /** The browser took over to scroll the page, so the divider goes back. */
  protected onPointerCancel(event: PointerEvent): void {
    if (!this.dragging()) return;
    this.position.set(this.before);
    this.endDrag(event);
  }

  private endDrag(event: PointerEvent): void {
    this.dragging.set(false);
    try {
      this.stage().nativeElement.releasePointerCapture?.(event.pointerId);
    } catch {
      // Ignore if capture was already released.
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.disabled()) return;
    const delta = event.shiftKey ? 10 : 2;
    let next: number | null = null;
    if (this.orientation() === 'vertical') {
      if (event.key === 'ArrowDown') next = this.clamped() + delta;
      else if (event.key === 'ArrowUp') next = this.clamped() - delta;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = 100;
    } else {
      const rtl = getComputedStyle(event.currentTarget as HTMLElement).direction === 'rtl';
      const [inc, dec] = rtl ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
      if (event.key === inc || event.key === 'ArrowUp') next = this.clamped() + delta;
      else if (event.key === dec || event.key === 'ArrowDown') next = this.clamped() - delta;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = 100;
    }
    if (next === null) return;
    event.preventDefault();
    this.position.set(Math.max(0, Math.min(100, next)));
  }

  private updateFromPointer(event: PointerEvent): void {
    const el = this.stage().nativeElement;
    const rect = el.getBoundingClientRect();
    let ratio: number;
    if (this.orientation() === 'vertical') {
      if (rect.height <= 0) return;
      ratio = (event.clientY - rect.top) / rect.height;
    } else {
      if (rect.width <= 0) return;
      const rtl = getComputedStyle(el).direction === 'rtl';
      ratio = rtl ? (rect.right - event.clientX) / rect.width : (event.clientX - rect.left) / rect.width;
    }
    this.position.set(Math.max(0, Math.min(100, Math.round(ratio * 1000) / 10)));
  }
}
