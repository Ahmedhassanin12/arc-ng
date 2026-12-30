import { isPlatformBrowser } from '@angular/common';
import {
  afterRenderEffect,
  computed,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { BrnCollapsibleContent, injectBrnCollapsible } from '@spartan-ng/brain/collapsible';
import { classes } from '@arc-ng/ui/utils';

@Directive({
  selector: '[hlmCollapsibleContent],hlm-collapsible-content',
  exportAs: 'hlmCollapsibleContent',
  hostDirectives: [{ directive: BrnCollapsibleContent, inputs: ['id'] }],
  host: { 'data-slot': 'collapsible-content' },
})
export class HlmCollapsibleContent {
  private readonly _collapsible = injectBrnCollapsible();
  private readonly _elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly _closing = signal(false);
  protected readonly _open = computed(() => this._collapsible?.state() === 'open');

  private _initialized = false;
  private _lastHeight = 0;
  private _running: Animation | null = null;

  constructor() {
    classes(() => (!this._open() && !this._closing() ? 'hidden' : ''));

    inject(DestroyRef).onDestroy(() => {
      this._running?.cancel();
      this._running = null;
      this._elementRef.nativeElement.style.overflow = '';
    });

    afterRenderEffect(() => {
      const open = this._open();
      const el = this._elementRef.nativeElement;

      if (!this._initialized) {
        this._initialized = true;
        if (this._isBrowser && open) {
          this._lastHeight = el.scrollHeight;
        }
        return;
      }

      if (!this._isBrowser || typeof el.animate !== 'function') {
        this._closing.set(false);
        return;
      }

      const reduce =
        typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
      const raw = getComputedStyle(el).getPropertyValue('--duration-base').trim();
      const duration = raw ? parseFloat(raw) * (raw.endsWith('ms') ? 1 : 1000) : 180;

      if (reduce || !Number.isFinite(duration) || duration <= 1) {
        this._running?.cancel();
        this._running = null;
        el.style.overflow = '';
        this._closing.set(false);
        return;
      }

      const currentHeight = el.getBoundingClientRect().height;
      this._running?.cancel();
      this._running = null;

      if (open) {
        this._closing.set(false);
        const targetHeight = el.scrollHeight;
        if (targetHeight <= 0) return;
        this._lastHeight = targetHeight;
        el.style.overflow = 'hidden';
        const anim = el.animate(
          [
            { height: `${currentHeight}px`, opacity: currentHeight > 0 ? 1 : 0 },
            { height: `${targetHeight}px`, opacity: 1 },
          ],
          { duration, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
        );
        this._running = anim;
        void anim.finished
          .then(() => {
            if (this._running !== anim) return;
            this._running = null;
            el.style.overflow = '';
          })
          .catch(() => undefined);
      } else {
        const startHeight = currentHeight || this._lastHeight;
        if (startHeight <= 0) {
          this._closing.set(false);
          return;
        }
        this._closing.set(true);
        el.style.overflow = 'hidden';
        const anim = el.animate(
          [
            { height: `${startHeight}px`, opacity: 1 },
            { height: '0px', opacity: 0 },
          ],
          { duration, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
        );
        this._running = anim;
        void anim.finished
          .then(() => {
            if (this._running !== anim) return;
            this._running = null;
            el.style.overflow = '';
            if (!this._open()) this._closing.set(false);
          })
          .catch(() => undefined);
      }
    });
  }
}
