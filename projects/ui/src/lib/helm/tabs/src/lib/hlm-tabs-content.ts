import { isPlatformBrowser } from '@angular/common';
import { afterRenderEffect, Directive, ElementRef, inject, input, PLATFORM_ID } from '@angular/core';
import { BrnTabs, BrnTabsContent } from '@spartan-ng/brain/tabs';
import { classes } from '@arc-ng/ui/utils';

@Directive({
  selector: '[hlmTabsContent]',
  exportAs: 'hlmTabsContent',
  hostDirectives: [{ directive: BrnTabsContent, inputs: ['brnTabsContent: hlmTabsContent'] }],
  host: {
    'data-slot': 'tabs-content',
  },
})
export class HlmTabsContent {
  public readonly contentFor = input.required<string>({ alias: 'hlmTabsContent' });

  private readonly _tabs = inject(BrnTabs);
  private readonly _elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private _initialized = false;
  private _prevTab: string | undefined;

  constructor() {
    classes(() => 'flex-1 rounded-sm text-sm outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-ring');

    afterRenderEffect(() => {
      const active = this._tabs.$activeTab();
      const prev = this._prevTab;
      this._prevTab = active;

      if (!this._initialized) {
        this._initialized = true;
        return;
      }

      if (!this._isBrowser || active !== this.contentFor() || active === prev) return;
      const el = this._elementRef.nativeElement;
      if (typeof el.animate !== 'function') return;
      if (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const raw = getComputedStyle(el).getPropertyValue('--duration-base').trim();
      const duration = raw ? parseFloat(raw) * (raw.endsWith('ms') ? 1 : 1000) : 180;
      if (!Number.isFinite(duration) || duration <= 1) return;

      el.animate(
        [
          { opacity: 0, filter: 'blur(3px)', transform: 'translateY(4px)' },
          { opacity: 1, filter: 'blur(0px)', transform: 'translateY(0)' },
        ],
        { duration, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      );
    });
  }
}
