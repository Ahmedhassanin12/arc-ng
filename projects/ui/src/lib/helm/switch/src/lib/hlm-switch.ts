import type { BooleanInput } from '@angular/cdk/coercion';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  inject,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { BrnFieldA11yService } from '@spartan-ng/brain/field';
import type { ChangeFn, TouchFn } from '@spartan-ng/brain/forms';
import { BrnSwitch, type BrnSwitchSize } from '@spartan-ng/brain/switch';
import { hlm } from '@arc-ng/ui/utils';
import type { ClassValue } from 'cn';
import { HlmSwitchThumb } from './hlm-switch-thumb';

export type SwitchTone = 'primary' | 'success' | 'warning' | 'danger';

const TONES: Readonly<Record<SwitchTone, string>> = {
  primary: 'data-checked:bg-primary',
  success: 'data-checked:bg-success',
  warning: 'data-checked:bg-warning',
  danger: 'data-checked:bg-danger',
};

export const HLM_SWITCH_VALUE_ACCESSOR = {
  provide: NG_VALUE_ACCESSOR,
  useExisting: forwardRef(() => HlmSwitch),
  multi: true,
};

@Component({
  selector: 'hlm-switch',
  exportAs: 'hlmSwitch',
  imports: [BrnSwitch, HlmSwitchThumb],
  providers: [HLM_SWITCH_VALUE_ACCESSOR],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'data-slot': 'switch',
    class: 'contents',
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    '[attr.aria-describedby]': 'null',
  },
  template: `
    <brn-switch
      [class]="_computedClass()"
      [size]="size()"
      [checked]="checked()"
      [disabled]="_disabled()"
      [id]="inputId()"
      [forceInvalid]="forceInvalid()"
      [aria-label]="ariaLabel()"
      [aria-labelledby]="ariaLabelledby()"
      [aria-describedby]="_describedBy()"
      (checkedChange)="handleChange($event)"
      (touched)="_onTouched?.()"
    >
      <hlm-switch-thumb />
    </brn-switch>
  `,
})
export class HlmSwitch implements ControlValueAccessor {
  public readonly userClass = input<ClassValue>('', { alias: 'class' });
  protected readonly _computedClass = computed(() =>
    hlm(
      'data-unchecked:bg-input cursor-pointer focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-[matches-spartan-invalid=true]:ring-destructive/20 data-[matches-spartan-invalid=true]:border-destructive rounded-full border border-transparent focus-visible:ring-2 data-[matches-spartan-invalid=true]:ring-3 data-[size=default]:h-[18.4px] data-[size=default]:w-[32px] data-[size=sm]:h-[14px] data-[size=sm]:w-[24px] group/switch relative pointer-coarse:after:absolute pointer-coarse:after:-inset-x-3 pointer-coarse:after:-inset-y-4 inline-flex shrink-0 items-center transition-colors duration-(--duration-fast) ease-standard outline-none data-disabled:cursor-not-allowed data-disabled:opacity-50',
      TONES[this.tone()],
      this.userClass(),
    ),
  );

  /** The checked state of the switch. */
  public readonly checkedInput = input<boolean, BooleanInput>(false, {
    alias: 'checked',
    transform: booleanAttribute,
  });
  public readonly checked = linkedSignal(this.checkedInput);

  /** Emits when the checked state of the switch changes. */
  public readonly checkedChange = output<boolean>();

  /** The disabled state of the switch. */
  public readonly disabled = input<boolean, BooleanInput>(false, {
    transform: booleanAttribute,
  });

  /** Colour when it is on. Use a status colour only when the setting has that meaning. */
  public readonly tone = input<SwitchTone>('primary');

  /** The size of the switch. */
  public readonly size = input<BrnSwitchSize>('default');

  /** Used to set the id on the underlying brn element. */
  public readonly inputId = input<string | null>(null);

  /** Whether to force the input into an invalid state. */
  public readonly forceInvalid = input<boolean, BooleanInput>(false, {
    transform: booleanAttribute,
  });

  /** Used to set the aria-label attribute on the underlying brn element. */
  public readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });

  /** Used to set the aria-labelledby attribute on the underlying brn element. */
  public readonly ariaLabelledby = input<string | null>(null, { alias: 'aria-labelledby' });

  /** Used to set the aria-describedby attribute on the underlying brn element. */
  public readonly ariaDescribedby = input<string | null>(null, { alias: 'aria-describedby' });

  /** Help and error text of the `hlm-field` around it are read out too. */
  private readonly _field = inject(BrnFieldA11yService, { optional: true });
  protected readonly _describedBy = computed(
    () => [this.ariaDescribedby(), this._field?.describedBy()].filter(Boolean).join(' ') || null,
  );

  protected readonly _disabled = linkedSignal(this.disabled);

  protected _onChange?: ChangeFn<boolean>;
  protected _onTouched?: TouchFn;

  protected handleChange(value: boolean): void {
    this.checked.set(value);
    this._onChange?.(value);
    this.checkedChange.emit(value);
  }

  /** CONTROL VALUE ACCESSOR */
  writeValue(value: boolean): void {
    this.checked.set(Boolean(value));
  }

  registerOnChange(fn: ChangeFn<boolean>): void {
    this._onChange = fn;
  }

  registerOnTouched(fn: TouchFn): void {
    this._onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this._disabled.set(isDisabled);
  }
}
