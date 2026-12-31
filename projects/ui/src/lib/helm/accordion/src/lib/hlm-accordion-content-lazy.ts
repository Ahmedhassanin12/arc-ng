import { Directive } from '@angular/core';
import { BrnAccordionContentLazy } from '@spartan-ng/brain/accordion';

/** Creates its content the first time the item opens, for content that is slow to draw. */
@Directive({
  selector: 'ng-template[hlmAccordionContentLazy]',
  exportAs: 'hlmAccordionContentLazy',
  hostDirectives: [BrnAccordionContentLazy],
})
export class HlmAccordionContentLazy {}
