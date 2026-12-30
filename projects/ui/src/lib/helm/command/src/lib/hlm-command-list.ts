import { isPlatformBrowser } from '@angular/common';
import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  PLATFORM_ID,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BrnCommand, BrnCommandList } from '@spartan-ng/brain/command';
import { classes, hlm } from '@arc-ng/ui/utils';

type IndicatorRect = {
  transform: string;
  width: number;
  height: number;
};

@Component({
  selector: '[hlmCommandList],hlm-command-list',
  exportAs: 'hlmCommandList',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: BrnCommandList,
      inputs: ['id'],
    },
  ],
  host: {
    'data-slot': 'command-list',
    '[attr.aria-label]': 'ariaLabel()',
    '[attr.data-gliding]': '_indicator() ? "true" : null',
  },
  template: `
    @if (_indicator(); as rect) {
      <span
        aria-hidden="true"
        role="presentation"
        data-slot="command-indicator"
        [class]="_indicatorClass()"
        [style.transform]="rect.transform"
        [style.width.px]="rect.width"
        [style.height.px]="rect.height"
      ></span>
    }
    <ng-content />
  `,
})
export class HlmCommandList {
  /** Name of the list of results. */
  public readonly ariaLabel = input('Results', { alias: 'aria-label' });

  private readonly _command = inject(BrnCommand, { optional: true });
  private readonly _elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  protected readonly _indicator = signal<IndicatorRect | null>(null);
  private readonly _animate = signal(false);
  private readonly _activeTick = signal(0);
  private _lastItem: HTMLElement | null = null;
  private _raf = 0;

  protected readonly _indicatorClass = computed(() =>
    hlm(
      'pointer-events-none absolute top-0 left-0 z-0 rounded-md bg-accent',
      this._animate()
        ? 'transition-[transform,width,height] duration-(--duration-slow) ease-spring'
        : 'transition-none',
    ),
  );

  constructor() {
    classes(
      () => 'group/command-list relative isolate max-h-80 scroll-py-1 outline-none overflow-x-hidden overflow-y-auto',
    );

    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(() => {
      if (this._raf && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(this._raf);
        this._raf = 0;
      }
    });

    this._command?.keyManager.change
      .pipe(takeUntilDestroyed(destroyRef))
      .subscribe(() => this._activeTick.update((n) => n + 1));

    afterRenderEffect(() => {
      this._activeTick();
      this._command?.search();
      this._command?.items();

      if (!this._isBrowser) return;
      untracked(() => {
        const host = this._elementRef.nativeElement;
        const item = host.querySelector<HTMLElement>(
          '[data-slot="command-item"][data-selected="true"]:not([data-hidden="true"])',
        );

        if (!item) {
          if (this._raf && typeof cancelAnimationFrame === 'function') {
            cancelAnimationFrame(this._raf);
            this._raf = 0;
          }
          this._animate.set(false);
          this._indicator.set(null);
          this._lastItem = null;
          return;
        }

        if (this._lastItem === null) {
          this._lastItem = item;
          return;
        }

        if (item === this._lastItem) {
          if (this._indicator() !== null) {
            this._animate.set(false);
            this._indicator.set(this._rectOf(host, item));
          }
          return;
        }

        if (this._raf && typeof cancelAnimationFrame === 'function') {
          cancelAnimationFrame(this._raf);
          this._raf = 0;
        }

        const nextRect = this._rectOf(host, item);
        if (!nextRect) {
          this._animate.set(false);
          this._indicator.set(null);
          this._lastItem = item;
          return;
        }

        if (this._indicator() === null) {
          const prevRect = this._rectOf(host, this._lastItem);
          const reduce =
            typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
          if (prevRect && !reduce && typeof requestAnimationFrame === 'function') {
            this._animate.set(false);
            this._indicator.set(prevRect);
            this._raf = requestAnimationFrame(() => {
              this._raf = 0;
              this._animate.set(true);
              this._indicator.set(nextRect);
            });
          } else {
            this._animate.set(false);
            this._indicator.set(nextRect);
          }
        } else {
          this._animate.set(true);
          this._indicator.set(nextRect);
        }

        this._lastItem = item;
      });
    });

    if (this._isBrowser && typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver(() => {
        if (this._indicator() === null) return;
        const host = this._elementRef.nativeElement;
        const item = host.querySelector<HTMLElement>(
          '[data-slot="command-item"][data-selected="true"]:not([data-hidden="true"])',
        );
        this._animate.set(false);
        this._indicator.set(this._rectOf(host, item));
      });
      observer.observe(this._elementRef.nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    }
  }

  private _rectOf(host: HTMLElement, item: HTMLElement | null): IndicatorRect | null {
    if (!item || !host.contains(item) || item.getAttribute('data-hidden') === 'true') return null;
    const hostRect = host.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();
    if (itemRect.width === 0 || itemRect.height === 0) return null;

    const x = itemRect.left - hostRect.left + host.scrollLeft - host.clientLeft;
    const y = itemRect.top - hostRect.top + host.scrollTop - host.clientTop;
    return {
      transform: `translate3d(${x}px, ${y}px, 0)`,
      width: itemRect.width,
      height: itemRect.height,
    };
  }
}
