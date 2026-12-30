import { BooleanInput } from '@angular/cdk/coercion';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import {
  type BrnSelect,
  BrnSelectContent,
  BrnSelectList,
  BrnSelectMultiple,
  injectBrnSelectBase,
} from '@spartan-ng/brain/select';
import { classes, hlm } from '@arc-ng/ui/utils';
import { HlmSelectScrollDown } from './hlm-select-scroll-down';
import { HlmSelectScrollUp } from './hlm-select-scroll-up';

@Component({
  selector: 'hlm-select-content',
  exportAs: 'hlmSelectContent',
  imports: [HlmSelectScrollUp, HlmSelectScrollDown, BrnSelectList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [BrnSelectContent],
  template: `
    @if (showScroll()) {
      <hlm-select-scroll-up />
    }

    <div
      brnSelectList
      [class]="_computedListboxClasses()"
      [attr.aria-labelledby]="_select.labelableId() ?? null"
      [attr.aria-multiselectable]="_multiple ? 'true' : null"
    >
      <ng-content />
    </div>

    @if (showScroll()) {
      <hlm-select-scroll-down />
    }
  `,
})
export class HlmSelectContent {
  /** The list takes its name from the button that opens it. */
  protected readonly _select = injectBrnSelectBase() as unknown as
    | BrnSelect<unknown>
    | BrnSelectMultiple<unknown>;
  protected readonly _multiple = this._select instanceof BrnSelectMultiple;

  protected readonly _computedListboxClasses = computed(() => hlm('flex flex-col'));

  public readonly showScroll = input<boolean, BooleanInput>(false, { transform: booleanAttribute });

  constructor() {
    classes(() => [
      'bg-popover no-scrollbar text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 ease-standard data-closed:zoom-out-97 data-open:zoom-in-97 data-open:blur-in-3 data-closed:blur-out-3 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 max-h-72 min-w-36 flex-col rounded-lg shadow-popover ring-1 duration-(--duration-fast) relative flex w-(--brn-select-width) overflow-x-hidden overflow-y-auto',
      this.showScroll() && 'scroll-py-6',
    ]);
  }
}
