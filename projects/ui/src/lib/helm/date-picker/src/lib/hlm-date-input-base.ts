import { Directive } from '@angular/core';
import { BrnDateInput } from '@spartan-ng/brain/date-picker';

/** Behaviour shared by the text inputs of the date pickers. */
@Directive()
export abstract class HlmDateInputBase<V> extends BrnDateInput<V> {
  /** The language of the picker's text. */
  protected get _textLocale(): string {
    return (this._datePicker as unknown as { textLocale: () => string }).textLocale();
  }

  /** The text on focus, while the picker holds the value it stands for. */
  private _textOnFocus: string | null = null;

  protected override _handleFocus(): void {
    super._handleFocus();
    const isValue = this._datePicker.value?.() != null || !this._inputValue();
    this._textOnFocus = isValue ? this._inputValue() : null;
  }

  /** Text that nobody changed is not read again: it does not show everything, such as the time of day. */
  protected override _commitDate(): void {
    if (this._inputValue() === this._textOnFocus) this._datePicker.touched?.();
    else super._commitDate();
  }
}
