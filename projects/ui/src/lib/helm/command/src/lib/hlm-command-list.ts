import { Directive, input } from '@angular/core';
import { BrnCommandList } from '@spartan-ng/brain/command';
import { classes } from '@arc-ng/ui/utils';

@Directive({
  selector: '[hlmCommandList],hlm-command-list',
  exportAs: 'hlmCommandList',
  hostDirectives: [
    {
      directive: BrnCommandList,
      inputs: ['id'],
    },
  ],
  host: {
    'data-slot': 'command-list',
    '[attr.aria-label]': 'ariaLabel()',
  },
})
export class HlmCommandList {
  /** Name of the list of results. */
  public readonly ariaLabel = input('Results', { alias: 'aria-label' });

  constructor() {
    classes(
      () => 'max-h-80 scroll-py-1 outline-none overflow-x-hidden overflow-y-auto',
    );
  }
}
