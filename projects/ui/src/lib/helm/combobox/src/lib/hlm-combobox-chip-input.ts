import { Directive } from '@angular/core';
import { BrnComboboxChipInput } from '@spartan-ng/brain/combobox';
import { classes } from '@arc-ng/ui/utils';

@Directive({
  selector: 'input[hlmComboboxChipInput]',
  exportAs: 'hlmComboboxChipInput',
  hostDirectives: [{ directive: BrnComboboxChipInput, inputs: ['id', 'aria-invalid'] }],
  host: { 'data-slot': 'combobox-chip-input' },
})
export class HlmComboboxChipInput {
  constructor() {
    classes(
      () =>
        'min-w-16 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-sm',
    );
  }
}
