import type { BooleanInput } from '@angular/cdk/coercion';
import { booleanAttribute, computed, Directive, input } from '@angular/core';
import {
  BrnComboboxAnchor,
  BrnComboboxPopoverTrigger,
  injectBrnComboboxBase,
} from '@spartan-ng/brain/combobox';
import { classes } from '@arc-ng/ui/utils';

/** The field of `hlm-combobox-multiple`: the chosen options, then the text field. */
@Directive({
  selector: '[hlmComboboxChips],hlm-combobox-chips',
  exportAs: 'hlmComboboxChips',
  hostDirectives: [BrnComboboxAnchor, BrnComboboxPopoverTrigger],
  host: {
    'data-slot': 'combobox-chips',
    '[attr.data-matches-spartan-invalid]': '_spartanInvalid() ? "true" : null',
  },
})
export class HlmComboboxChips {
  private readonly _combobox = injectBrnComboboxBase();

  /** Whether to force the field into an invalid state. */
  public readonly forceInvalid = input<boolean, BooleanInput>(false, {
    transform: booleanAttribute,
  });

  protected readonly _spartanInvalid = computed(
    () => this.forceInvalid() || this._combobox.controlState?.()?.spartanInvalid,
  );

  constructor() {
    classes(
      () =>
        'flex min-h-9 w-full cursor-text flex-wrap items-center gap-1 rounded-md border border-input bg-card px-1.5 py-1 text-sm pointer-coarse:min-h-11 has-[input:focus-visible]:border-ring data-[matches-spartan-invalid=true]:border-destructive',
    );
  }
}
