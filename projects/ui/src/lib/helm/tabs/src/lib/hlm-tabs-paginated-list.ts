import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronLeft, lucideChevronRight } from '@ng-icons/lucide';
import { BrnTabs, BrnTabsList, BrnTabsTrigger } from '@spartan-ng/brain/tabs';
import { classes, hlm } from '@arc-ng/ui/utils';
import type { ClassValue } from 'cn';

/** Width an arrow covers at each end, so the tab in view is not under it. */
const ARROW_WIDTH = 40;

/**
 * A tab list for more tabs than fit. It scrolls under a finger or a wheel, and an arrow fades in
 * at each end that has more tabs. Keyboard users move with the arrow keys, so the arrows are for
 * pointers only.
 *
 * @example
 * <hlm-paginated-tabs-list aria-label="Project">
 *   <button hlmTabsTrigger="overview" type="button">Overview</button>
 *   <button hlmTabsTrigger="activity" type="button">Activity</button>
 * </hlm-paginated-tabs-list>
 */
@Component({
  selector: 'hlm-paginated-tabs-list',
  exportAs: 'hlmTabsPaginatedList',
  imports: [NgIcon],
  providers: [provideIcons({ lucideChevronRight, lucideChevronLeft })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [BrnTabsList],
  host: {
    'data-slot': 'tabs-paginated-list',
    'data-variant': 'default',
    '(focusin)': '_show($event.target)',
  },
  template: `
    <div
      #scroller
      class="scroll-smooth overflow-x-auto rounded-md [scrollbar-width:none] motion-reduce:scroll-auto"
      (scroll)="_measure()"
    >
      <div #track [class]="_trackClass()"><ng-content /></div>
    </div>

    <button
      data-pagination="previous"
      type="button"
      aria-hidden="true"
      tabindex="-1"
      class="cursor-pointer"
      [class]="_previousClass()"
      (click)="_move(-1)"
    >
      <ng-icon name="lucideChevronLeft" class="icon-4 rtl:rotate-180" />
    </button>
    <button
      data-pagination="next"
      type="button"
      aria-hidden="true"
      tabindex="-1"
      class="cursor-pointer"
      [class]="_nextClass()"
      (click)="_move(1)"
    >
      <ng-icon name="lucideChevronRight" class="icon-4 rtl:rotate-180" />
    </button>
  `,
})
export class HlmTabsPaginatedList {
  /** Classes of the row of tabs. */
  public readonly tabListClass = input<ClassValue>('', { alias: 'tabListClass' });
  /** Classes of both arrows. */
  public readonly paginationButtonClass = input<ClassValue>('');

  private readonly _tabs = inject(BrnTabs);
  private readonly _triggers = contentChildren(BrnTabsTrigger, { descendants: true });
  private readonly _scroller = viewChild.required<ElementRef<HTMLElement>>('scroller');
  private readonly _track = viewChild.required<ElementRef<HTMLElement>>('track');

  private readonly _canGoBack = signal(false);
  private readonly _canGoOn = signal(false);

  protected readonly _trackClass = computed(() => hlm('flex h-9 w-max min-w-full p-0.5 pointer-coarse:h-auto', this.tabListClass()));
  protected readonly _previousClass = computed(() => this._arrowClass('start-0 justify-start bg-linear-to-r rtl:bg-linear-to-l', this._canGoBack()));
  protected readonly _nextClass = computed(() => this._arrowClass('end-0 justify-end bg-linear-to-l rtl:bg-linear-to-r', this._canGoOn()));

  constructor() {
    classes(() => 'group/tabs-list relative block w-full min-w-0 rounded-md border border-outline bg-card text-muted-foreground');

    const destroyRef = inject(DestroyRef);
    const rendered = signal(false);
    afterNextRender(() => {
      rendered.set(true);
      this._measure();
      if (typeof ResizeObserver !== 'function') return;
      const observer = new ResizeObserver(() => this._measure());
      observer.observe(this._scroller().nativeElement);
      observer.observe(this._track().nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });

    // Also when the tab is chosen from code.
    effect(() => {
      const chosen = this._tabs.$activeTab();
      // Before the first render the tabs do not know their names yet.
      if (!rendered()) return;
      const trigger = this._triggers().find((one) => one.triggerFor() === chosen);
      if (trigger) this._show(trigger.elementRef.nativeElement);
    });
  }

  protected _measure(): void {
    const box = this._scroller().nativeElement;
    // Negative from right to left.
    const scrolled = Math.abs(box.scrollLeft);
    this._canGoBack.set(scrolled > 1);
    this._canGoOn.set(scrolled < box.scrollWidth - box.clientWidth - 1);
  }

  /** Scrolls the row, not the page, until the tab is clear of the arrows. */
  protected _show(tab: EventTarget | null): void {
    if (!(tab instanceof HTMLElement) || tab.getAttribute('role') !== 'tab') return;
    const box = this._scroller().nativeElement;
    const view = box.getBoundingClientRect();
    const item = tab.getBoundingClientRect();
    const before = item.left - (view.left + ARROW_WIDTH);
    const after = item.right - (view.right - ARROW_WIDTH);
    const by = before < 0 ? before : after > 0 ? after : 0;
    if (by) box.scrollBy?.({ left: by });
  }

  /** `1` shows later tabs, `-1` earlier ones. */
  protected _move(direction: 1 | -1): void {
    const box = this._scroller().nativeElement;
    const forward = getComputedStyle(box).direction === 'rtl' ? -1 : 1;
    box.scrollBy({ left: direction * forward * (box.clientWidth - 2 * ARROW_WIDTH) });
  }

  private _arrowClass(side: string, shown: boolean): string {
    return hlm(
      'absolute inset-y-0 z-10 flex w-12 cursor-pointer items-center rounded-md from-card from-55% to-transparent px-1.5 text-muted-foreground transition-[opacity,visibility] duration-(--duration-slow) ease-standard hover:text-foreground active:text-foreground',
      side,
      shown ? 'visible opacity-100' : 'invisible opacity-0',
      this.paginationButtonClass(),
    );
  }
}
