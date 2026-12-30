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
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { BrnCheckbox } from '@spartan-ng/brain/checkbox';
import { BrnFieldA11yService } from '@spartan-ng/brain/field';
import type { ChangeFn, TouchFn } from '@spartan-ng/brain/forms';
import { hlm } from '@arc-ng/ui/utils';
import type { ClassValue } from 'cn';

export type CheckboxTone = 'primary' | 'success' | 'warning' | 'danger';

const TONES: Readonly<Record<CheckboxTone, string>> = {
  primary: 'data-checked:bg-primary data-checked:border-primary',
  success: 'data-checked:bg-success data-checked:border-success',
  warning: 'data-checked:bg-warning data-checked:border-warning',
  danger: 'data-checked:bg-danger data-checked:border-danger',
};

export const HLM_CHECKBOX_VALUE_ACCESSOR = {
  provide: NG_VALUE_ACCESSOR,
  useExisting: forwardRef(() => HlmCheckbox),
  multi: true,
};

@Component({
  selector: 'hlm-checkbox',
  exportAs: 'hlmCheckbox',
  imports: [BrnCheckbox],
  providers: [HLM_CHECKBOX_VALUE_ACCESSOR],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'contents peer',
    'data-slot': 'checkbox',
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    // The host has no role, so ARIA state is bound on the inner checkbox button instead.
    '[attr.aria-describedby]': 'null',
    '[attr.data-disabled]': '_disabled() ? "" : null',
  },
  template: `
    <brn-checkbox
      [id]="inputId()"
      [name]="name()"
      [class]="_computedClass()"
      [checked]="checked()"
      [(indeterminate)]="indeterminate"
      [disabled]="_disabled()"
      [required]="required()"
      [aria-label]="ariaLabel()"
      [aria-labelledby]="ariaLabelledby()"
      [aria-describedby]="_describedBy()"
      [forceInvalid]="forceInvalid()"
      (checkedChange)="_handleChange($event)"
      (touched)="_onTouched?.()"
    >
      @if (checked() || indeterminate()) {
        <span class="flex items-center justify-center text-current transition-none">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="size-3.5"
            aria-hidden="true"
          >
            @if (indeterminate()) {
              <path
                d="M5 12h14"
                [style.stroke-dasharray]="24"
                [class.animate-[arc-check-draw_var(--duration-base)_var(--ease-standard)_both]]="_animate()"
              />
            } @else {
              <path
                d="M20 6 9 17l-5-5"
                [style.stroke-dasharray]="24"
                [class.animate-[arc-check-draw_var(--duration-base)_var(--ease-standard)_both]]="_animate()"
              />
            }
          </svg>
        </span>
      }
    </brn-checkbox>
  `,
})
export class HlmCheckbox implements ControlValueAccessor {
  public readonly userClass = input<ClassValue>('', { alias: 'class' });

  protected readonly _computedClass = computed(() =>
    hlm(
      'border-input data-checked:text-primary-foreground data-[matches-spartan-invalid=true]:aria-checked:border-primary data-[matches-spartan-invalid=true]:border-destructive focus-visible:ring-ring data-[matches-spartan-invalid=true]:ring-destructive/20 flex size-4 items-center justify-center relative rounded-sm pointer-coarse:after:absolute pointer-coarse:after:-inset-3.5 border group-has-disabled/field:opacity-50 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background data-[matches-spartan-invalid=true]:ring-3 peer shrink-0 cursor-pointer outline-none transition-[background-color,border-color,transform] duration-(--duration-fast) ease-standard active:scale-95 disabled:cursor-not-allowed disabled:opacity-50',
      TONES[this.tone()],
      this.userClass(),
      this._errorStateClass(),
    ),
  );

  /** Colour when it is checked. Use a status colour only when the choice has that meaning. */
  public readonly tone = input<CheckboxTone>('primary');

  /** Used to set the id on the underlying brn element. */
  public readonly inputId = input<string | null>(null);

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

  /** The checked state of the checkbox. */
  public readonly checkedInput = input<boolean, BooleanInput>(false, {
    alias: 'checked',
    transform: booleanAttribute,
  });
  public readonly checked = linkedSignal(this.checkedInput);

  /** Emits when checked state changes. */
  public readonly checkedChange = output<boolean>();

  /**
   * The indeterminate state of the checkbox.
   * For example, a "select all/deselect all" checkbox may be in the indeterminate state when some but not all of its sub-controls are checked.
   */
  public readonly indeterminate = model<boolean>(false);

  /** The name attribute of the checkbox. */
  public readonly name = input<string | null>(null);

  /** Whether the checkbox is required. */
  public readonly required = input<boolean, BooleanInput>(false, { transform: booleanAttribute });

  /** Whether the checkbox is disabled. */
  public readonly disabled = input<boolean, BooleanInput>(false, { transform: booleanAttribute });

  /** Whether to force the checkbox into an invalid state. */
  public readonly forceInvalid = input<boolean, BooleanInput>(false, {
    transform: booleanAttribute,
  });

  protected readonly _disabled = linkedSignal(this.disabled);
  /** Animates the stroke only after user interaction, never on initial render. */
  protected readonly _animate = signal(false);

  private readonly _brnCheckbox = viewChild.required(BrnCheckbox);

  private readonly _spartanInvalid = computed(
    () => this.forceInvalid() || this._brnCheckbox().spartanInvalid?.(),
  );
  protected readonly _errorStateClass = computed(() =>
    this._spartanInvalid() ? 'border-destructive focus-visible:border-destructive' : '',
  );

  protected _onChange?: ChangeFn<boolean>;
  protected _onTouched?: TouchFn;

  protected _handleChange(value: boolean): void {
    if (this._disabled()) return;
    this._animate.set(true);
    this.checked.set(value);
    this.checkedChange.emit(value);
    this._onChange?.(value);
  }

  /** CONTROL VALUE ACCESSOR */
  writeValue(value: boolean): void {
    this.checked.set(value);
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
