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
  private _hasPlaced = false;
  private _lastItem: HTMLElement | null = null;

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
    this._command?.keyManager.change
      .pipe(takeUntilDestroyed(destroyRef))
      .subscribe(() => this._activeTick.update((n) => n + 1));

    afterRenderEffect(() => {
      this._activeTick();
      this._command?.search();
      this._command?.items();

      if (!this._isBrowser) return;
      this._measure(true);
    });

    if (this._isBrowser && typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver(() => this._measure(false));
      observer.observe(this._elementRef.nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    }
  }

  private _measure(allowAnimate: boolean): void {
    const host = this._elementRef.nativeElement;
    const item = host.querySelector<HTMLElement>(
      '[data-slot="command-item"][data-selected="true"]:not([data-hidden="true"])',
    );
    if (!item) {
      this._hasPlaced = false;
      this._lastItem = null;
      this._animate.set(false);
      this._indicator.set(null);
      return;
    }

    const hostRect = host.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();
    if (itemRect.width === 0 || itemRect.height === 0) {
      this._hasPlaced = false;
      this._lastItem = null;
      this._animate.set(false);
      this._indicator.set(null);
      return;
    }

    const x = itemRect.left - hostRect.left + host.scrollLeft - host.clientLeft;
    const y = itemRect.top - hostRect.top + host.scrollTop - host.clientTop;
    const itemChanged = this._hasPlaced && item !== this._lastItem;

    this._animate.set(allowAnimate && itemChanged);
    this._indicator.set({
      transform: `translate3d(${x}px, ${y}px, 0)`,
      width: itemRect.width,
      height: itemRect.height,
    });
    this._hasPlaced = true;
    this._lastItem = item;
  }
}
