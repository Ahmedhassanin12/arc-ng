import { afterNextRender, Directive, ElementRef, inject } from '@angular/core';
import { BrnOverlayRef } from '@spartan-ng/brain/overlay';
import { classes } from '@arc-ng/ui/utils';

/** Title of a popover, and its name for screen readers. */
@Directive({
  selector: '[hlmPopoverTitle]',
  exportAs: 'hlmPopoverTitle',
  host: { 'data-slot': 'popover-title' },
})
export class HlmPopoverTitle {
  private readonly _element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly _overlayId = inject(BrnOverlayRef, { optional: true })?.overlayId;

  constructor() {
    classes(() => 'font-medium');
    afterNextRender(() => {
      const popover = this._element.closest('[role=dialog]');
      if (!popover || popover.hasAttribute('aria-label') || popover.hasAttribute('aria-labelledby')) return;
      this._element.id ||= `hlm-popover-title-${this._overlayId}`;
      popover.setAttribute('aria-labelledby', this._element.id);
    });
  }
}
