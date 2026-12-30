import { afterNextRender, Directive, ElementRef, inject } from '@angular/core';
import { BrnOverlayRef } from '@spartan-ng/brain/overlay';
import { classes } from '@arc-ng/ui/utils';

/** More about a popover, read after its name. */
@Directive({
  selector: '[hlmPopoverDescription]',
  exportAs: 'hlmPopoverDescription',
  host: { 'data-slot': 'popover-description' },
})
export class HlmPopoverDescription {
  private readonly _element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly _overlayId = inject(BrnOverlayRef, { optional: true })?.overlayId;

  constructor() {
    classes(() => 'text-muted-foreground');
    afterNextRender(() => {
      const popover = this._element.closest('[role=dialog]');
      if (!popover || popover.hasAttribute('aria-describedby')) return;
      this._element.id ||= `hlm-popover-description-${this._overlayId}`;
      popover.setAttribute('aria-describedby', this._element.id);
    });
  }
}
