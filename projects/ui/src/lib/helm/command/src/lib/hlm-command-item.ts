import { Directive, ElementRef, inject } from '@angular/core';
import { BrnCommandItem } from '@spartan-ng/brain/command';
import { classes } from '@arc-ng/ui/utils';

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
  constructor() {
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
        "cursor-pointer data-selected:bg-accent data-selected:active:bg-[color-mix(in_oklch,var(--accent),var(--foreground)_8%)] data-selected:text-foreground relative flex items-center gap-2 rounded-md px-2 py-2 text-start pointer-coarse:min-h-11 text-sm outline-none select-none [&_ng-icon:not([class*='text-'])]:text-[length:--spacing(4)] group/command-item w-full data-disabled:pointer-events-none data-disabled:opacity-50 data-hidden:hidden [&>ng-icon]:pointer-events-none [&>ng-icon]:shrink-0",
    );
  }
}
