import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BrnAccordionContent } from '@spartan-ng/brain/accordion';
import { classes } from '@arc-ng/ui/utils';

/** Keys the accordion uses to move between titles. */
const ACCORDION_KEYS: ReadonlySet<string> = new Set([
  'Enter',
  ' ',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
  'PageUp',
  'PageDown',
]);

@Component({
  selector: 'hlm-accordion-content',
  exportAs: 'hlmAccordionContent',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [BrnAccordionContent],
  host: { 'data-slot': 'accordion-content', '(keydown)': '_keepKeys($event)' },
  template: `
    <div class="min-h-0 overflow-hidden">
      <div class="px-4 pt-1 pb-4 text-muted-foreground"><ng-content /></div>
    </div>
  `,
})
export class HlmAccordionContent {
  constructor() {
    // Rows instead of a measured height, so content that grows while it is open is never cut off.
    classes(
      () =>
        'grid transition-[grid-template-rows] duration-(--duration-base) ease-standard data-[state=closed]:grid-rows-[0fr] data-[state=open]:grid-rows-[1fr]',
    );
  }

  /** Brain cancels these keys anywhere in the accordion, which stops Enter on links and buttons in the content. */
  protected _keepKeys(event: KeyboardEvent): void {
    if (ACCORDION_KEYS.has(event.key)) event.stopPropagation();
  }
}
