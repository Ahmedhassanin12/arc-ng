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
import { BrnTabs, BrnTabsList } from '@spartan-ng/brain/tabs';
import { classes, hlm } from '@arc-ng/ui/utils';
import { type VariantProps, cva } from 'class-variance-authority';

export const listVariants = cva(
  'relative isolate rounded-md p-0.5 group-data-horizontal/tabs:h-9 pointer-coarse:group-data-horizontal/tabs:h-auto data-[variant=line]:rounded-none group/tabs-list text-muted-foreground inline-flex w-fit items-center justify-center group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col',
  {
    variants: {
      variant: {
        default: 'border border-outline bg-card',
        line: 'gap-1 bg-transparent',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);
type ListVariants = VariantProps<typeof listVariants>;

type IndicatorRect = {
  transform: string;
  width: number | null;
  height: number | null;
};

@Component({
  selector: '[hlmTabsList],hlm-tabs-list',
  exportAs: 'hlmTabsList',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [BrnTabsList],
  host: {
    'data-slot': 'tabs-list',
    '[attr.data-variant]': 'variant()',
    '[attr.data-gliding]': '_indicator() ? "true" : null',
  },
  template: `
    @if (_indicator(); as rect) {
      <span
        aria-hidden="true"
        role="presentation"
        data-slot="tabs-indicator"
        [class]="_indicatorClass()"
        [style.transform]="rect.transform"
        [style.width.px]="rect.width"
        [style.height.px]="rect.height"
      ></span>
    }
    <ng-content />
  `,
})
export class HlmTabsList {
  public readonly variant = input<ListVariants['variant']>('default');

  private readonly _tabs = inject(BrnTabs, { optional: true });
  private readonly _elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  protected readonly _indicator = signal<IndicatorRect | null>(null);
  private readonly _animate = signal(false);
  private _initialized = false;
  private _lastTab: string | undefined;
  private _lastTrigger: HTMLElement | null = null;
  private _raf = 0;

  protected readonly _indicatorClass = computed(() => {
    const vertical = this._tabs?.$orientation() === 'vertical';
    const isLine = this.variant() === 'line';
    return hlm(
      'pointer-events-none absolute z-0',
      this._animate()
        ? 'transition-[transform,width,height] duration-(--duration-spring) ease-spring'
        : 'transition-none',
      isLine
        ? vertical
          ? 'top-0 -end-1 w-0.5 bg-foreground'
          : 'bottom-[-5px] left-0 h-0.5 bg-foreground'
        : 'top-0 left-0 rounded-sm bg-accent',
    );
  });

  constructor() {
    classes(() => listVariants({ variant: this.variant() }));

    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(() => {
      if (this._raf && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(this._raf);
        this._raf = 0;
      }
    });

    afterRenderEffect(() => {
      const activeTab = this._tabs?.$activeTab();
      this._tabs?.$orientation();
      this._tabs?.direction();
      this.variant();

      if (!this._isBrowser) return;
      untracked(() => {
        const host = this._elementRef.nativeElement;
        const activeTrigger = host.querySelector<HTMLElement>('[role="tab"][data-state="active"]');

        if (!this._initialized) {
          this._initialized = true;
          this._lastTab = activeTab;
          this._lastTrigger = activeTrigger;
          return;
        }

        if (activeTab === this._lastTab) {
          if (this._indicator() !== null) {
            this._animate.set(false);
            this._indicator.set(this._rectOf(host, activeTrigger));
          }
          this._lastTrigger = activeTrigger;
          return;
        }

        if (this._raf && typeof cancelAnimationFrame === 'function') {
          cancelAnimationFrame(this._raf);
          this._raf = 0;
        }

        const nextRect = this._rectOf(host, activeTrigger);
        if (!nextRect) {
          this._animate.set(false);
          this._indicator.set(null);
          this._lastTab = activeTab;
          this._lastTrigger = activeTrigger;
          return;
        }

        if (this._indicator() === null) {
          const prevRect = this._rectOf(host, this._lastTrigger);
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

        this._lastTab = activeTab;
        this._lastTrigger = activeTrigger;
      });
    });

    if (this._isBrowser && typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver(() => {
        if (this._indicator() === null) return;
        const host = this._elementRef.nativeElement;
        const trigger = host.querySelector<HTMLElement>('[role="tab"][data-state="active"]');
        this._animate.set(false);
        this._indicator.set(this._rectOf(host, trigger));
      });
      observer.observe(this._elementRef.nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    }
  }

  private _rectOf(host: HTMLElement, trigger: HTMLElement | null): IndicatorRect | null {
    if (!trigger || !host.contains(trigger)) return null;
    const hostRect = host.getBoundingClientRect();
    const triggerRect = trigger.getBoundingClientRect();
    if (triggerRect.width === 0 && triggerRect.height === 0) return null;

    const x = triggerRect.left - hostRect.left - host.clientLeft;
    const y = triggerRect.top - hostRect.top - host.clientTop;
    const vertical = this._tabs?.$orientation() === 'vertical';
    const isLine = this.variant() === 'line';

    return isLine
      ? vertical
        ? { transform: `translate3d(0, ${y}px, 0)`, width: null, height: triggerRect.height }
        : { transform: `translate3d(${x}px, 0, 0)`, width: triggerRect.width, height: null }
      : { transform: `translate3d(${x}px, ${y}px, 0)`, width: triggerRect.width, height: triggerRect.height };
  }
}
