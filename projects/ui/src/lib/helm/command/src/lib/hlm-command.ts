import { Directive, effect, inject, untracked } from '@angular/core';
import { BrnCommand } from '@spartan-ng/brain/command';
import { classes } from '@arc-ng/ui/utils';

@Directive({
  selector: '[hlmCommand],hlm-command',
  exportAs: 'hlmCommand',
  hostDirectives: [
    {
      directive: BrnCommand,
      inputs: ['id', 'filter', 'search', 'disabled'],
      outputs: ['valueChange', 'searchChange'],
    },
  ],
  host: {
    'data-slot': 'command',
  },
})
export class HlmCommand {
  constructor() {
    const command = inject(BrnCommand);
    // When a search hides every item, the brain leaves the last one active, and Enter would run it.
    // This runs after the brain has looked for another item, because host directives come first.
    effect(() => {
      command.search();
      untracked(() => {
        if (command.keyManager.activeItem?.visible() === false) command.keyManager.setActiveItem(-1);
      });
    });
    classes(
      () =>
        'bg-popover text-popover-foreground rounded-xl flex size-full flex-col overflow-hidden',
    );
  }
}
