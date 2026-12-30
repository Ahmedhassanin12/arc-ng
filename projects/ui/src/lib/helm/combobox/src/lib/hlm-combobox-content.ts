import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  contentChild,
  input,
  signal,
  type Signal,
} from '@angular/core';
import { BrnComboboxContent, injectBrnComboboxBase } from '@spartan-ng/brain/combobox';
import { classes } from '@arc-ng/ui/utils';
import { HlmComboboxEmpty } from './hlm-combobox-empty';
import { HlmComboboxStatus } from './hlm-combobox-status';

@Component({
  selector: '[hlmComboboxContent],hlm-combobox-content',
  exportAs: 'hlmComboboxContent',
  hostDirectives: [{ directive: BrnComboboxContent, inputs: ['id'] }],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-slot': 'combobox-content' },
  template: `
    <ng-content />
    <span role="status" class="sr-only">{{ _status() }}</span>
  `,
})
export class HlmComboboxContent {
  /** What is read out when a search finds nothing, without a `hlm-combobox-empty` or status to say so. */
  public readonly noResultsLabel = input('No results');

  /** What is read out when a search finds items. */
  public readonly resultsLabel = input<(count: number) => string>((count) =>
    count === 1 ? '1 result' : `${count} results`,
  );

  protected readonly _status = signal('');

  private readonly _empty = contentChild(HlmComboboxEmpty, { descendants: true });
  private readonly _message = contentChild(HlmComboboxStatus, { descendants: true });

  constructor() {
    // Single and multiple comboboxes both have their items, which the shared type leaves out.
    const combobox = injectBrnComboboxBase() as unknown as {
      search: Signal<string>;
      items: Signal<readonly { visible(): boolean }[]>;
    };
    // Read out after a pause in typing, not after every letter.
    // After rendering, when the options have their values.
    afterRenderEffect((onCleanup) => {
      const search = combobox.search();
      const count = combobox.items().filter((item) => item.visible()).length;
      this._status.set('');
      if (!search) return;
      // An empty or status message reads itself out: never two messages.
      const silent = !count && (this._empty() || this._message());
      const text = count ? this.resultsLabel()(count) : silent ? '' : this.noResultsLabel();
      const timer = setTimeout(() => this._status.set(text), 500);
      onCleanup(() => clearTimeout(timer));
    });
    classes(() => 'group/combobox-content bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 ease-standard data-closed:zoom-out-97 data-open:zoom-in-97 data-open:blur-in-3 data-closed:blur-out-3 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 rounded-lg shadow-popover ring-1 duration-(--duration-fast) relative flex w-(--brn-combobox-width) min-w-36 max-w-[calc(100vw-1rem)] flex-col overflow-hidden');
  }
}
