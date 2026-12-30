import { Directive, inject, input } from '@angular/core';
import { BrnComboboxList, BrnComboboxMultiple } from '@spartan-ng/brain/combobox';
import { classes } from '@arc-ng/ui/utils';

@Directive({
  selector: '[hlmComboboxList],hlm-combobox-list',
  exportAs: 'hlmComboboxList',
  hostDirectives: [{ directive: BrnComboboxList, inputs: ['id'] }],
  host: {
    'data-slot': 'combobox-list',
    '[attr.aria-label]': 'ariaLabel()',
    '[attr.aria-multiselectable]': '_multiple ? "true" : null',
  },
})
export class HlmComboboxList {
  /** Name of the list. */
  public readonly ariaLabel = input('Options', { alias: 'aria-label' });

  /** Screen readers then say that several options can be chosen. */
  protected readonly _multiple = !!inject(BrnComboboxMultiple, { optional: true });

  constructor() {
    classes(() => 'block max-h-72 overflow-y-auto overscroll-contain p-1 data-empty:p-0');
  }
}
