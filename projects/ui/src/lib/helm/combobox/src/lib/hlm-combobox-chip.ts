import type { BooleanInput } from '@angular/cdk/coercion';
import { booleanAttribute, ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideX } from '@ng-icons/lucide';
import { BrnComboboxChip, BrnComboboxChipRemove } from '@spartan-ng/brain/combobox';
import { classes } from '@arc-ng/ui/utils';

@Component({
  selector: 'hlm-combobox-chip',
  exportAs: 'hlmComboboxChip',
  imports: [NgIcon, BrnComboboxChipRemove],
  providers: [provideIcons({ lucideX })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: BrnComboboxChip, inputs: ['value'] }],
  host: { 'data-slot': 'combobox-chip' },
  template: `
    <ng-content />
    @if (showRemove()) {
      <button
        brnComboboxChipRemove
        type="button"
        class="grid size-5 cursor-pointer place-items-center rounded-sm hover:bg-hover active:bg-accent disabled:cursor-default pointer-coarse:size-11"
        [attr.aria-label]="removeAriaLabel()"
      >
        <ng-icon name="lucideX" class="icon-4" />
      </button>
    }
  `,
})
export class HlmComboboxChip {
  /** Whether the chip has a button that removes it. */
  public readonly showRemove = input<boolean, BooleanInput>(true, { transform: booleanAttribute });
  /** Name of that button. Say which option it removes. */
  public readonly removeAriaLabel = input('Remove');

  constructor() {
    classes(
      () =>
        'flex min-h-6 items-center gap-1 rounded-sm bg-muted ps-2 pe-0.5 outline-none focus-visible:ring-2 focus-visible:ring-ring data-disabled:opacity-50 pointer-coarse:min-h-11',
    );
  }
}
