import type { BooleanInput } from '@angular/cdk/coercion';
import { booleanAttribute, ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronDown, lucideX } from '@ng-icons/lucide';
import {
  BrnComboboxAnchor,
  BrnComboboxImports,
  BrnComboboxPopoverTrigger,
} from '@spartan-ng/brain/combobox';
import { HlmInputGroup, HlmInputGroupImports } from '@arc-ng/ui/input-group';
import { classes } from '@arc-ng/ui/utils';

@Component({
  selector: 'hlm-combobox-input',
  exportAs: 'hlmComboboxInput',
  imports: [HlmInputGroupImports, NgIcon, BrnComboboxImports, BrnComboboxPopoverTrigger],
  providers: [provideIcons({ lucideChevronDown, lucideX })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [BrnComboboxAnchor, HlmInputGroup],
  // The text field inside carries the name.
  host: { '[attr.aria-label]': 'null' },
  template: `
    <input
      brnComboboxInput
      #field="brnComboboxInput"
      brnComboboxPopoverTrigger
      [closeOnTriggerClick]="false"
      hlmInputGroupInput
      [id]="inputId()"
      [placeholder]="placeholder()"
      [attr.aria-label]="ariaLabel()"
      [forceInvalid]="forceInvalid()"
    />

    <hlm-input-group-addon align="inline-end">
      @if (showClear()) {
        <button
          *brnComboboxClear
          hlmInputGroupButton
          type="button"
          size="icon-xs"
          variant="ghost"
          [disabled]="field.disabled()"
          [attr.aria-label]="clearAriaLabel()"
        >
          <ng-icon name="lucideX" />
        </button>
      }
      <button
        brnComboboxPopoverTrigger
        hlmInputGroupButton
        type="button"
        size="icon-xs"
        variant="ghost"
        [disabled]="field.disabled()"
        [attr.aria-label]="triggerAriaLabel()"
      >
        <ng-icon name="lucideChevronDown" />
      </button>
    </hlm-input-group-addon>
  `,
})
export class HlmComboboxInput {
  private static _id = 0;

  /** Id of the text field, for its label. */
  public readonly inputId = input(`hlm-combobox-input-${HlmComboboxInput._id++}`);
  /** Hint shown while the field is empty. */
  public readonly placeholder = input('');
  /** Name of the text field, when there is no visible label. */
  public readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });
  /** Whether to show a button that empties the field. */
  public readonly showClear = input<boolean, BooleanInput>(false, { transform: booleanAttribute });
  /** Whether to force the field into an invalid state. */
  public readonly forceInvalid = input<boolean, BooleanInput>(false, {
    transform: booleanAttribute,
  });
  /** Name of the button that opens the list. */
  public readonly triggerAriaLabel = input('Show options');
  /** Name of the button that empties the field. */
  public readonly clearAriaLabel = input('Clear');

  constructor() {
    classes(() => 'w-full pointer-coarse:min-h-11');
  }
}
