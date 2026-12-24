import { Directive } from '@angular/core';
import { classes } from '@arc-ng/ui/utils';

@Directive({
  selector: '[hlmSelectValuesContent],hlm-select-values-content',
  exportAs: 'hlmSelectValuesContent',
})
export class HlmSelectValuesContent {
  constructor() {
    // Text and badges share one line and end in … when they do not fit.
    classes(() => 'block min-w-0 truncate text-start *:not-last:me-1');
  }
}
