import { InteractivityChecker } from '@angular/cdk/a11y';
import { Directive, ElementRef, inject } from '@angular/core';
import { BrnOverlayRef } from '@spartan-ng/brain/overlay';
import { classes } from '@arc-ng/ui/utils';

@Directive({
  selector: '[hlmPopoverContent],hlm-popover-content',
  exportAs: 'hlmPopoverContent',
  host: {
    'data-slot': 'popover-content',
    '[attr.data-state]': 'state()',
    '(keydown)': '_onKeydown($event)',
  },
})
export class HlmPopoverContent {
  private readonly _overlayRef = inject(BrnOverlayRef);
  private readonly _element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly _checker = inject(InteractivityChecker);
  public state = this._overlayRef.state;

  constructor() {
    classes(
      () =>
        'bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 ease-standard data-closed:zoom-out-97 data-open:zoom-in-97 data-open:blur-in-3 data-closed:blur-out-3 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 gap-4 rounded-lg p-4 text-sm shadow-popover ring-1 duration-(--duration-base) relative flex w-72 max-w-[calc(100vw-1rem)] flex-col outline-none',
    );
  }

  /**
   * The popover is at the end of the page, so Tab past its last control would jump to the top and leave it
   * open behind. Close it instead, which returns focus to its button.
   */
  protected _onKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Tab' || event.defaultPrevented) return;

    const controls = [...this._element.querySelectorAll<HTMLElement>('*')].filter(
      (element) =>
        this._checker.isFocusable(element) &&
        this._checker.isTabbable(element) &&
        // Tab stops once in a group of radios, on the chosen one.
        !(element instanceof HTMLInputElement && element.type === 'radio' && !element.checked &&
          this._element.querySelector(`input[type=radio][name="${element.name}"]:checked`)),
    );
    const edge = controls.at(event.shiftKey ? 0 : -1);
    const active = document.activeElement;
    if (edge && active !== edge && this._element.contains(active) && active !== this._element) return;

    event.preventDefault();
    this._overlayRef.close();
  }
}
