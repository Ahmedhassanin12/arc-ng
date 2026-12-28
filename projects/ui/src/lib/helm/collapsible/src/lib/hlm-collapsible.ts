import { Directive } from '@angular/core';
import { BrnCollapsible } from '@spartan-ng/brain/collapsible';

/** Shows or hides one part of the page. Bind `[(expanded)]` to open it from code. */
@Directive({
  selector: '[hlmCollapsible],hlm-collapsible',
  exportAs: 'hlmCollapsible',
  hostDirectives: [
    {
      directive: BrnCollapsible,
      inputs: ['expanded', 'disabled'],
      outputs: ['expandedChange'],
    },
  ],
  host: { 'data-slot': 'collapsible' },
})
export class HlmCollapsible {}
