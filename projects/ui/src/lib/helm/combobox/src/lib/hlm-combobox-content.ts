import { Directive } from '@angular/core';
import { BrnComboboxContent } from '@spartan-ng/brain/combobox';
import { classes } from '@arc-ng/ui/utils';

@Directive({
  selector: '[hlmComboboxContent],hlm-combobox-content',
  exportAs: 'hlmComboboxContent',
  hostDirectives: [{ directive: BrnComboboxContent, inputs: ['id'] }],
  host: { 'data-slot': 'combobox-content' },
})
export class HlmComboboxContent {
  constructor() {
    classes(() => 'group/combobox-content bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 ring-foreground/10 rounded-lg shadow-popover ring-1 duration-(--duration-fast) relative flex w-(--brn-combobox-width) min-w-36 max-w-[calc(100vw-1rem)] flex-col overflow-hidden');
  }
}
