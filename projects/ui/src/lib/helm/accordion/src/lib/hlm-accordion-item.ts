import { Directive, effect, inject, model, untracked } from '@angular/core';
import { BrnAccordionItem, injectBrnAccordion } from '@spartan-ng/brain/accordion';
import { classes } from '@arc-ng/ui/utils';

/** One title with its content. Bind `[(opened)]` to open it from code. */
@Directive({
  selector: '[hlmAccordionItem],hlm-accordion-item',
  exportAs: 'hlmAccordionItem',
  hostDirectives: [{ directive: BrnAccordionItem, inputs: ['disabled'] }],
  host: { 'data-slot': 'accordion-item' },
})
export class HlmAccordionItem {
  private readonly _item = inject(BrnAccordionItem);
  private readonly _accordion = injectBrnAccordion();

  /** Whether the content shows. It also turns false when another item of a single accordion opens. */
  public readonly opened = model(false);

  constructor() {
    // Through the accordion, because the item itself refuses while it is disabled, also to start open.
    effect(() => {
      const opened = this.opened();
      untracked(() => {
        if (opened === (this._item.state() === 'open')) return;
        if (opened) this._accordion.openItem(this._item.id);
        else this._accordion.closeItem(this._item.id);
      });
    });
    effect(() => {
      const open = this._item.state() === 'open';
      untracked(() => this.opened.set(open));
    });
    classes(() => 'block');
  }
}
