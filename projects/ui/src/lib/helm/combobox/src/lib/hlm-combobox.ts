import { Directive } from '@angular/core';
import { BrnCombobox } from '@spartan-ng/brain/combobox';
import {
  BrnPopover,
  provideBrnPopoverConfig,
  provideBrnPopoverDefaultOptions,
} from '@spartan-ng/brain/popover';
import { classes } from '@arc-ng/ui/utils';

/** A text field that filters a list and keeps one of its options. */
@Directive({
  selector: '[hlmCombobox],hlm-combobox',
  exportAs: 'hlmCombobox',
  providers: [
    provideBrnPopoverConfig({ align: 'start', sideOffset: 6 }),
    provideBrnPopoverDefaultOptions({ role: null }),
  ],
  hostDirectives: [
    {
      directive: BrnCombobox,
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
export class HlmCombobox {
  constructor() {
    classes(() => 'block');
  }
}
