import { DestroyRef, Directive, effect, ElementRef, inject, input, untracked } from '@angular/core';
import { BrnCommandItem } from '@spartan-ng/brain/command';
import { classes } from '@arc-ng/ui/utils';
import { HlmCommandKeywords } from './hlm-command-filter';

@Directive({
  selector: 'button[hlmCommandItem],button[hlm-command-item]',
  exportAs: 'hlmCommandItem',
  hostDirectives: [
    {
      directive: BrnCommandItem,
      inputs: ['value', 'disabled', 'id'],
      outputs: ['selected'],
    },
  ],
  host: {
    'data-slot': 'command-item',
  },
})
export class HlmCommandItem {
  /** Other words that find this item, such as `['sign out']` for "Log out". */
  public readonly keywords = input<readonly string[]>([]);

  constructor() {
    const words = inject(HlmCommandKeywords, { optional: true });
    const brain = inject(BrnCommandItem);
    effect(() => {
      // An item without keywords adds nothing, and its value may not be set yet.
      const keywords = this.keywords();
      if (!keywords.length) return;
      const value = brain.value();
      untracked(() => words?.set(this, value, keywords.join(' ')));
    });
    inject(DestroyRef).onDestroy(() => words?.remove(this));

    // The brain calls this for the first item as soon as the page loads, which would scroll the
    // whole page to the command list. Only the list itself has to scroll.
    const item = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    item.scrollIntoView = () => {
      const list = item.closest('[data-slot=command-list]');
      if (!list) return;
      const { top, bottom } = item.getBoundingClientRect();
      const view = list.getBoundingClientRect();
      const space = 4;
      if (top < view.top + space) list.scrollTop += top - view.top - space;
      else if (bottom > view.bottom - space) list.scrollTop += bottom - view.bottom + space;
    };
    classes(
      () =>
        "cursor-pointer data-selected:bg-accent group-data-[gliding=true]/command-list:data-selected:bg-transparent data-selected:active:bg-[color-mix(in_oklch,var(--accent),var(--foreground)_8%)] data-selected:text-foreground relative z-10 flex items-center gap-2 rounded-md px-2 py-2 text-start pointer-coarse:min-h-11 text-sm outline-none select-none [&_ng-icon:not([class*='text-'])]:text-[length:--spacing(4)] group/command-item w-full data-disabled:pointer-events-none data-disabled:opacity-50 data-hidden:hidden [&>ng-icon]:pointer-events-none [&>ng-icon]:shrink-0",
    );
  }
}
