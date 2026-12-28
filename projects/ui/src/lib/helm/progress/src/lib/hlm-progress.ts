import { Directive } from '@angular/core';
import { BrnProgress } from '@spartan-ng/brain/progress';
import { classes } from '@arc-ng/ui/utils';

/** How much is done. Name it with `aria-label`, and leave out `value` while the amount is unknown. */
@Directive({
  selector: 'hlm-progress,[hlmProgress]',
  exportAs: 'hlmProgress',
  hostDirectives: [{ directive: BrnProgress, inputs: ['value', 'max', 'getValueLabel'] }],
  host: { 'data-slot': 'progress' },
})
export class HlmProgress {
  constructor() {
    classes(() => 'bg-accent relative flex h-1.5 w-full overflow-hidden rounded-full');
  }
}
