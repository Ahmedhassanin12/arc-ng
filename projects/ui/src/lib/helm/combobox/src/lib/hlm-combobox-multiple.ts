import { Directive } from '@angular/core';
import { BrnComboboxMultiple } from '@spartan-ng/brain/combobox';
import {
  BrnPopover,
  provideBrnPopoverConfig,
  provideBrnPopoverDefaultOptions,
} from '@spartan-ng/brain/popover';
import { classes } from '@arc-ng/ui/utils';

/** A combobox that keeps several options, shown as chips. */
@Directive({
  selector: '[hlmComboboxMultiple],hlm-combobox-multiple',
  exportAs: 'hlmComboboxMultiple',
  providers: [
    provideBrnPopoverConfig({ align: 'start', sideOffset: 6 }),
    provideBrnPopoverDefaultOptions({ role: null }),
  ],
  hostDirectives: [
    {
      directive: BrnComboboxMultiple,
      inputs: [
        'autoHighlight',
        'closeOnSelect',
        'disabled',
        'filter',
        'filterOptions',
        'isItemEqualToValue',
        'itemToString',
        'search',
        'value',
      ],
      outputs: ['searchChange', 'valueChange'],
    },
    {
      directive: BrnPopover,
      inputs: ['align', 'sideOffset', 'state', 'offsetX', 'scrollStrategy'],
      outputs: ['stateChanged', 'closed'],
    },
  ],
  host: { 'data-slot': 'combobox' },
})
export class HlmComboboxMultiple {
  constructor() {
    classes(() => 'block');
  }
}
