import { afterNextRender, Directive, ElementRef, inject, input } from '@angular/core';

/** Names the popover of a date picker, and starts it on the chosen day, or else today. */
@Directive({ selector: '[hlmDatePopup]' })
export class HlmDatePopup {
  private readonly _element = inject<ElementRef<HTMLElement>>(ElementRef);

  /** The accessible name of the popover. */
  public readonly label = input.required<string>({ alias: 'hlmDatePopup' });

  constructor() {
    afterNextRender(() => {
      const content = this._element.nativeElement;
      content.closest('[role="dialog"]')?.setAttribute('aria-label', this.label());
      const day = content.querySelector<HTMLElement>('[role="gridcell"][tabindex="0"]');
      (day ?? content.querySelector<HTMLElement>('button:not(:disabled), input'))?.focus();
    });
  }
}
