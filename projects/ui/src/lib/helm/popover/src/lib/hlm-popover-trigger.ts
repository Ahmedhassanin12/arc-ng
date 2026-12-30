import { Directive, inject } from '@angular/core';
import { BrnPopover, BrnPopoverTrigger } from '@spartan-ng/brain/popover';

@Directive({
  selector: 'button[hlmPopoverTrigger],button[hlmPopoverTriggerFor]',
  exportAs: 'hlmPopoverTrigger',
  hostDirectives: [
    {
      directive: BrnPopoverTrigger,
      inputs: ['id', 'brnPopoverTriggerFor: hlmPopoverTriggerFor', 'type'],
    },
  ],
  host: { 'data-slot': 'popover-trigger', '(keydown.tab)': '_leave()', '(keydown.shift.tab)': '_leave()' },
})
export class HlmPopoverTrigger {
  private readonly _trigger = inject(BrnPopoverTrigger);
  private readonly _popover = inject(BrnPopover, { optional: true });

  /** A popover with nothing to focus leaves focus on its button, so leaving the button closes it. */
  protected _leave(): void {
    if (this._trigger.state() === 'open') (this._trigger.brnPopoverTriggerFor() ?? this._popover)?.close();
  }
}
