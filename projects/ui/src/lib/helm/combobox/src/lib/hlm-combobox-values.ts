import { Directive } from '@angular/core';
import { BrnComboboxValues } from '@spartan-ng/brain/combobox';

/** A template for the chosen options of `hlm-combobox-multiple`. */
@Directive({ selector: '[hlmComboboxValues]', hostDirectives: [BrnComboboxValues] })
export class HlmComboboxValues {}
