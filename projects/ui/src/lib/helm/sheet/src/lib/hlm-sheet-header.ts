import { Directive } from '@angular/core';
import { classes } from '@arc-ng/ui/utils';

@Directive({
  selector: '[hlmSheetHeader],hlm-sheet-header',
  exportAs: 'hlmSheetHeader',
  host: { 'data-slot': 'sheet-header' },
})
export class HlmSheetHeader {
  constructor() {
    classes(() => 'flex flex-col gap-1.5 p-4 pe-14');
  }
}
