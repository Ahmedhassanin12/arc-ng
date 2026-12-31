import { Directive } from '@angular/core';
import { BrnAccordion } from '@spartan-ng/brain/accordion';
import { classes } from '@arc-ng/ui/utils';

/** A list of titles that open to show their content. One is open at a time, or several with `type="multiple"`. */
@Directive({
  selector: '[hlmAccordion],hlm-accordion',
  exportAs: 'hlmAccordion',
  hostDirectives: [{ directive: BrnAccordion, inputs: ['type'] }],
  host: { 'data-slot': 'accordion' },
})
export class HlmAccordion {
  constructor() {
    classes(
      () =>
        'block w-full min-w-0 divide-y divide-border overflow-hidden rounded-lg border border-border bg-card text-sm text-card-foreground shadow-panel',
    );
  }
}
