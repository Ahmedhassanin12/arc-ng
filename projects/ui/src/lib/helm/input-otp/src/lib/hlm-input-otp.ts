import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Renderer2,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  output,
  viewChild,
} from '@angular/core';
import { BrnFieldControl, provideBrnLabelable } from '@spartan-ng/brain/field';
import { BrnInputOtpImports, type InputMode } from '@spartan-ng/brain/input-otp';
import { classes } from '@arc-ng/ui/utils';

let nextId = 0;

/** Arabic and Persian keyboards type their own digits. A code is always checked against 0 to 9. */
const toLatinDigits = (text: string): string =>
  text.replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (digit) => String(digit.charCodeAt(0) & 0xf));

/**
 * A code from a text message, an email or an app. One real field lies under the boxes, so
 * pasting, password managers and the code suggestion of a phone all work.
 * Works with `formControl`, `ngModel` and `formField`.
 *
 * @example
 * <hlm-input-otp [length]="6" [groupSize]="3" label="Code" [(value)]="code" (completed)="verify($event)" />
 */
@Component({
  selector: 'hlm-input-otp',
  exportAs: 'hlmInputOtp',
  imports: [BrnInputOtpImports],
  providers: [provideBrnLabelable(HlmInputOtp)],
  hostDirectives: [BrnFieldControl],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-slot': 'input-otp' },
  template: `
    <!-- Codes are read from left to right in every language. -->
    <brn-input-otp
      dir="ltr"
      class="flex w-fit max-w-full items-center gap-2"
      [length]="length()"
      [inputId]="inputId()"
      [slotPattern]="characters()"
      [transformPaste]="_latin"
      [mask]="mask()"
      [disabled]="disabled()"
      [autofocus]="autofocus()"
      [value]="value()"
      (valueChange)="value.set($event)"
      (completed)="completed.emit($event)"
    >
      @for (group of _groups(); track $index) {
        @if (!$first) {
          <span aria-hidden="true" class="h-0.5 w-2 shrink-0 rounded-full bg-input"></span>
        }
        <span aria-hidden="true" class="flex min-w-0">
          @for (index of group; track index) {
            <brn-input-otp-slot
              [index]="index"
              class="relative -ms-px flex h-10 w-9 min-w-0 items-center justify-center border bg-card text-base font-medium tabular-nums transition-colors duration-(--duration-fast) first:ms-0 first:rounded-s-md last:rounded-e-md data-[active=true]:z-10 data-[active=true]:border-ring data-[active=true]:ring-1 data-[active=true]:ring-ring pointer-coarse:h-11 pointer-coarse:w-11"
              [class]="_invalid() ? 'border-danger' : 'border-input'"
            >
              <span class="h-5 w-px bg-foreground"></span>
            </brn-input-otp-slot>
          }
        </span>
      }
      <input
        #field
        brnInputOtpInput
        class="z-20"
        [inputMode]="inputMode()"
        [aria-invalid]="_invalid()"
        [attr.aria-label]="label() || null"
        (focus)="_caretToEnd()"
        (click)="_caretToEnd()"
        (keydown)="_onKeydown($event)"
        (blur)="touch.emit()"
      />
    </brn-input-otp>
  `,
})
export class HlmInputOtp {
  /** Number of characters in the code. */
  public readonly length = input(6, { transform: numberAttribute });
  /** Splits the boxes into groups of this size, such as 3 for `123 456`. All together when `0`. */
  public readonly groupSize = input(0, { transform: numberAttribute });
  /** The code so far (two-way bindable). Text, so zeros at the start stay. */
  public readonly value = model<string>('');
  /** Which characters fit, as a pattern for one character. */
  public readonly characters = input<string | RegExp>('[0-9]');
  /** Keyboard to show on a phone. Use `text` for codes with letters. */
  public readonly inputMode = input<InputMode>('numeric');
  /** Accessible name. Leave it out when a `hlmFieldLabel` names the field. */
  public readonly label = input('');
  /** Shows dots instead of the characters. */
  public readonly mask = input(false, { transform: booleanAttribute });
  /** Shows the code without letting it change. A form sets this for you. */
  public readonly disabled = input(false, { transform: booleanAttribute });
  /** Marks the code as wrong. A form with an error does this for you. */
  public readonly forceInvalid = input(false, { transform: booleanAttribute });
  /** Puts the focus here when the page opens. */
  public readonly autofocus = input(false, { transform: booleanAttribute });
  /** Id of the field, for a `<label for>`. */
  public readonly inputId = input(`hlm-input-otp-${++nextId}`);

  /** Emits the code when the last character is typed or pasted. */
  public readonly completed = output<string>();
  /** Emits when focus leaves the field. A form then counts it as touched. */
  public readonly touch = output<void>();

  /** @internal The id a field label points to. */
  public readonly labelableId = this.inputId;

  private readonly _control = inject(BrnFieldControl);
  private readonly _field = viewChild.required<ElementRef<HTMLInputElement>>('field');
  protected readonly _latin = toLatinDigits;
  protected readonly _invalid = computed(() => this.forceInvalid() || !!this._control.spartanInvalid());

  protected readonly _groups = computed(() => {
    const length = Math.max(1, this.length());
    const size = this.groupSize() > 0 ? this.groupSize() : length;
    const slots = Array.from({ length }, (_, index) => index);
    return Array.from({ length: Math.ceil(length / size) }, (_, i) => slots.slice(i * size, (i + 1) * size));
  });

  constructor() {
    classes(() => 'block w-fit max-w-full has-[:disabled]:opacity-50');
    // Before Brain reads the field, which drops every character that does not fit the pattern.
    const stop = inject(Renderer2).listen(
      inject<ElementRef<HTMLElement>>(ElementRef).nativeElement,
      'input',
      (event: Event) => {
        const field = event.target as HTMLInputElement;
        const latin = toLatinDigits(field.value);
        if (latin !== field.value) field.value = latin;
      },
      { capture: true },
    );
    inject(DestroyRef).onDestroy(stop);
  }

  /** Moves focus to the field. */
  public focus(): void {
    this._field().nativeElement.focus();
  }

  /** The caret is drawn after the last character, so the real one stays there too. */
  protected _caretToEnd(): void {
    const field = this._field().nativeElement;
    if (field.selectionStart === field.selectionEnd) field.setSelectionRange(field.value.length, field.value.length);
  }

  protected _onKeydown(event: KeyboardEvent): void {
    if (event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) return;
    if (['ArrowLeft', 'ArrowUp', 'Home'].includes(event.key)) event.preventDefault();
  }
}
