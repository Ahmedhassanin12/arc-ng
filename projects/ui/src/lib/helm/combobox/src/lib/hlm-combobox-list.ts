import { Directive, input } from '@angular/core';
import { BrnComboboxList } from '@spartan-ng/brain/combobox';
import { classes } from '@arc-ng/ui/utils';

@Directive({
  selector: '[hlmComboboxList],hlm-combobox-list',
  exportAs: 'hlmComboboxList',
  hostDirectives: [{ directive: BrnComboboxList, inputs: ['id'] }],
  host: { 'data-slot': 'combobox-list', '[attr.aria-label]': 'ariaLabel()' },
})
export class HlmComboboxList {
  /** Name of the list. */
  public readonly ariaLabel = input('Options', { alias: 'aria-label' });

  constructor() {
    classes(() => 'block max-h-72 overflow-y-auto overscroll-contain p-1 data-empty:p-0');
  }
}
