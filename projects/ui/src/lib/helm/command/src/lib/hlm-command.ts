import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { BrnCommand } from '@spartan-ng/brain/command';
import { classes } from '@arc-ng/ui/utils';
import { hlmCommandProviders } from './hlm-command-filter';

@Component({
  selector: '[hlmCommand],hlm-command',
  exportAs: 'hlmCommand',
  providers: hlmCommandProviders,
  changeDetection: ChangeDetectionStrategy.OnPush,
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
  template: `
    <ng-content />
    <span role="status" class="sr-only">{{ _status() }}</span>
  `,
})
export class HlmCommand {
  /** What is read out when a search finds nothing. */
  public readonly noResultsLabel = input('No results');

  /** What is read out when a search finds items. */
  public readonly resultsLabel = input<(count: number) => string>((count) =>
    count === 1 ? '1 result' : `${count} results`,
  );

  protected readonly _status = signal('');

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
    // Read out after a pause in typing, not after every letter.
    effect((onCleanup) => {
      if (!command.search()) {
        this._status.set('');
        return;
      }
      const count = command.items().filter((item) => item.visible()).length;
      const timer = setTimeout(
        () => this._status.set(count ? this.resultsLabel()(count) : this.noResultsLabel()),
        500,
      );
      onCleanup(() => clearTimeout(timer));
    });
    classes(
      () =>
        'bg-popover text-popover-foreground rounded-xl flex size-full flex-col overflow-hidden',
    );
  }
}
