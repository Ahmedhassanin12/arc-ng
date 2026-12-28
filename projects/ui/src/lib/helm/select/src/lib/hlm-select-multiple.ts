import { Directive, inject } from '@angular/core';
import {
  BrnPopover,
  provideBrnPopoverConfig,
  provideBrnPopoverDefaultOptions,
} from '@spartan-ng/brain/popover';
import { BrnSelectMultiple } from '@spartan-ng/brain/select';
import { classes } from '@arc-ng/ui/utils';

@Directive({
  selector: '[hlmSelectMultiple],hlm-select-multiple',
  exportAs: 'hlmSelectMultiple',
  providers: [
    provideBrnPopoverConfig({
      align: 'start',
      sideOffset: 6,
    }),
    provideBrnPopoverDefaultOptions({ role: null }),
  ],
  hostDirectives: [
    {
      directive: BrnSelectMultiple,
      inputs: ['disabled', 'value', 'isItemEqualToValue', 'itemToString'],
      outputs: ['valueChange'],
    },
    {
      directive: BrnPopover,
      inputs: [
        'align',
        'closeOnOutsidePointerEvents',
        'sideOffset',
        'state',
        'offsetX',
        'scrollStrategy',
      ],
      outputs: ['stateChanged', 'closed'],
    },
  ],
  host: { 'data-slot': 'select', '(focusout)': '_onFocusout()' },
})
export class HlmSelectMultiple {
  private readonly _select = inject(BrnSelectMultiple);

  constructor() {
    classes(() => 'block');
  }

  /** Tabbing past the button counts as touched. Opening the list does not: that ends when it closes. */
  protected _onFocusout(): void {
    if (!this._select.isExpanded()) this._select['_onTouched']?.();
  }
}
