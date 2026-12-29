import { Directive } from '@angular/core';
import { BrnComboboxStatus } from '@spartan-ng/brain/combobox';
import { classes } from '@arc-ng/ui/utils';

/** Loading and error messages. Keep it in place and change what is in it, so that it is read out. */
@Directive({
  selector: '[hlmComboboxStatus],hlm-combobox-status',
  exportAs: 'hlmComboboxStatus',
  hostDirectives: [BrnComboboxStatus],
  host: { 'data-slot': 'combobox-status' },
})
export class HlmComboboxStatus {
  constructor() {
    classes(() => 'flex w-full items-center gap-2 text-sm text-muted-foreground not-empty:px-3 not-empty:py-2');
  }
}
