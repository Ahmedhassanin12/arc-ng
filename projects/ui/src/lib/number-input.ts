import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  LOCALE_ID,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideMinus, lucidePlus } from '@ng-icons/lucide';
import { BrnFieldA11yService, BrnFieldControl, provideBrnLabelable } from '@spartan-ng/brain/field';

let nextId = 0;

/** Digits after the point, also for numbers such as `1e-7`. */
function decimals(value: number): number {
  const [digits, exponent] = String(value).toLowerCase().split('e');
  return Math.max(0, (digits.split('.')[1]?.length ?? 0) - Number(exponent ?? 0));
}

const round = (value: number, digits: number): number => Number(value.toFixed(Math.min(100, digits)));

/** Arabic and Persian digits, and the wide ones of a Japanese or Chinese keyboard. */
const DIGITS = /[\u0660-\u0669\u06f0-\u06f9\uff10-\uff19]/g;
const MINUS = /[-\u2212\u2013\ufe63\uff0d]/g;

/**
 * Reads a number as people of the format write it: `1.234,5` in German, `١٢٣` in Arabic, `$1,200`.
 * Returns `null` for text that is not one clear number.
 */
export function parseNumber(text: string, format: Intl.NumberFormat): number | null {
  const parts = format.formatToParts(format.resolvedOptions().style === 'percent' ? -123.456 : -12345.6);
  const plain = new Intl.NumberFormat(format.resolvedOptions().locale, { useGrouping: true }).formatToParts(-1234567.8);
  const sign = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? plain.find((part) => part.type === type)?.value ?? '';
  const decimal = sign('decimal') || '.';
  const group = sign('group');

  let rest = text
    .replace(DIGITS, (digit) => String(digit.charCodeAt(0) & 0xf))
    .replace(/[\s\u061c\u200e\u200f]/g, '')
    .replace(MINUS, '-')
    .replace(/\u2019/g, "'");
  // A currency, a unit or a percent sign on either side, with the minus before or after the first.
  const negative = /^[^\d]*-/.test(rest);
  rest = rest.replace(/^[^\d.,٫]+/, '').replace(/[^\d]+$/, '');
  if (!rest) return null;

  const groupSign = group.trim() === '’' ? "'" : group.trim();
  // A number pad types a point, also where people write a comma and the point has no other use.
  if (!rest.includes(decimal) && groupSign !== '.' && rest.split('.').length === 2) rest = rest.replace('.', decimal);
  const at = rest.lastIndexOf(decimal);
  let whole = at < 0 ? rest : rest.slice(0, at);
  let fraction = at < 0 ? '' : rest.slice(at + decimal.length);
  if (groupSign && whole.includes(groupSign)) {
    const chunks = whole.split(groupSign);
    if (at < 0 && chunks.length === 2 && chunks[1].length !== 3) {
      // `1.5` typed by a German: too short for a thousand, so it is the point of a number pad.
      [whole, fraction] = chunks;
    } else if (chunks[0].length > 3 || chunks[0] === '' || chunks.at(-1)?.length !== 3) {
      return null;
    } else {
      whole = chunks.join('');
    }
  }
  if (!/^\d*$/.test(whole) || !/^\d*$/.test(fraction) || !(whole + fraction)) return null;
  const value = Number(`${whole || '0'}.${fraction || '0'}`);
  const signed = negative && value !== 0 ? -value : value;
  return format.resolvedOptions().style === 'percent' ? round(signed / 100, fraction.length + 2) : signed;
}

/**
 * A field for an amount, with buttons to go up and down. Type freely: the number is read, kept
 * between `min` and `max` and written in the reader's way when you leave the field or press Enter.
 * Letters cannot be typed. A pasted "$1,200" or "12 kg" works, text without a number is left out.
 * The mouse wheel never changes it. Works with `formControl`, `ngModel` and `formField`.
 *
 * @example
 * <arc-number-input label="Seats" [min]="1" [max]="50" [(value)]="seats" />
 */
@Component({
  selector: 'arc-number-input',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon],
  providers: [provideIcons({ lucideMinus, lucidePlus }), provideBrnLabelable(ArcNumberInput)],
  hostDirectives: [BrnFieldControl],
  host: { class: 'block w-full min-w-0' },
  template: `
    <div
      class="flex h-9 w-full items-stretch overflow-hidden rounded-md border border-input bg-card text-base transition-colors duration-(--duration-fast) pointer-coarse:h-11 md:text-sm"
      [class]="
        isInvalid()
          ? 'border-danger! ring-3 ring-danger/20'
          : 'focus-within:border-ring focus-within:ring-1 focus-within:ring-ring'
      "
      [class.opacity-50]="disabled()"
    >
      @if (showButtons()) {
        <button
          type="button"
          tabindex="-1"
          class="inline-flex w-9 shrink-0 cursor-pointer touch-manipulation items-center justify-center border-border text-muted-foreground outline-none select-none transition-colors duration-(--duration-fast) hover:bg-hover hover:text-foreground active:bg-accent disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent pointer-coarse:w-11 border-e"
          [attr.aria-label]="decreaseLabel()"
          [attr.aria-controls]="inputId()"
          [disabled]="!canStep(-1)"
          (mousedown)="$event.preventDefault()"
          (pointerdown)="hold(-1, $event)"
          (pointerup)="release()"
          (pointerleave)="release()"
          (pointercancel)="release()"
          (contextmenu)="$event.preventDefault()"
          (click)="press(-1)"
        >
          <ng-icon name="lucideMinus" class="icon-4" aria-hidden="true" />
        </button>
      }
      <input
        #field
        type="text"
        role="spinbutton"
        autocomplete="off"
        autocorrect="off"
        spellcheck="false"
        class="w-full min-w-0 flex-1 bg-transparent px-2.5 text-foreground tabular-nums outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
        [class.text-center]="showButtons()"
        [id]="inputId()"
        [attr.inputmode]="keyboard()"
        [attr.aria-label]="label() || null"
        [attr.aria-valuemin]="min() ?? null"
        [attr.aria-valuemax]="max() ?? null"
        [attr.aria-valuenow]="value() ?? null"
        [attr.aria-valuetext]="value() === null ? null : shown()"
        [attr.aria-invalid]="isInvalid() || null"
        [attr.aria-describedby]="a11y?.describedBy()"
        [placeholder]="placeholder()"
        [disabled]="disabled()"
        [readOnly]="readonly()"
        [value]="draft() ?? shown()"
        (beforeinput)="onBeforeInput($event)"
        (compositionstart)="beforeWord = field.value"
        (compositionend)="onWordEnd($event)"
        (input)="draft.set(field.value)"
        (keydown)="onKeydown($event)"
        (blur)="commit(); touch.emit()"
      />
      @if (showButtons()) {
        <button
          type="button"
          tabindex="-1"
          class="inline-flex w-9 shrink-0 cursor-pointer touch-manipulation items-center justify-center border-border text-muted-foreground outline-none select-none transition-colors duration-(--duration-fast) hover:bg-hover hover:text-foreground active:bg-accent disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent pointer-coarse:w-11 border-s"
          [attr.aria-label]="increaseLabel()"
          [attr.aria-controls]="inputId()"
          [disabled]="!canStep(1)"
          (mousedown)="$event.preventDefault()"
          (pointerdown)="hold(1, $event)"
          (pointerup)="release()"
          (pointerleave)="release()"
          (pointercancel)="release()"
          (contextmenu)="$event.preventDefault()"
          (click)="press(1)"
        >
          <ng-icon name="lucidePlus" class="icon-4" aria-hidden="true" />
        </button>
      }
    </div>
  `,
})
export class ArcNumberInput {
  /** The number, or `null` when the field is empty (two-way bindable). */
  readonly value = model<number | null>(null);
  /** Lowest number. */
  readonly min = input<number | undefined>(undefined);
  /** Highest number. */
  readonly max = input<number | undefined>(undefined);
  /** How far one press goes. Its decimals are also how many a typed number keeps, unless `format` says so. */
  readonly step = input(1, { transform: numberAttribute });
  /** How far Page Up, Page Down and Shift with an arrow go, in steps. */
  readonly largeStep = input(10, { transform: numberAttribute });
  /** How to write the number, such as `{ style: 'currency', currency: 'EUR' }`. */
  readonly format = input<Intl.NumberFormatOptions>({});
  /** Language to read and write numbers in. The language of the app when left out. */
  readonly locale = input<string>();
  /** Accessible name. Leave it out when a `hlmFieldLabel` names the field. */
  readonly label = input('');
  /** Text while the field is empty. */
  readonly placeholder = input('');
  /** Shows the buttons to go up and down. */
  readonly showButtons = input(true, { transform: booleanAttribute });
  /** Accessible name of the minus button. */
  readonly decreaseLabel = input('Decrease');
  /** Accessible name of the plus button. */
  readonly increaseLabel = input('Increase');
  /** Shows the number without letting it change. A form sets this for you. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Lets people select and copy the number, but not change it. */
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Id of the field, for a `<label for>`. */
  readonly inputId = input(`arc-number-input-${++nextId}`);

  /** Emits when focus leaves the field. A form then counts it as touched. */
  readonly touch = output<void>();

  /** @internal The id a field label points to. */
  readonly labelableId = this.inputId;

  private readonly appLocale = inject(LOCALE_ID);
  private readonly control = inject(BrnFieldControl);
  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');
  protected readonly a11y = inject(BrnFieldA11yService, { optional: true });
  protected readonly isInvalid = computed(() => !!this.control.spartanInvalid());
  /** What is being typed, or `null` when the field shows the value. */
  protected readonly draft = signal<string | null>(null);

  private readonly formatter = computed(() => {
    const format = this.format();
    const styled = format.style === 'currency';
    const digits = Math.max(0, decimals(this.stepSize()) - (format.style === 'percent' ? 2 : 0));
    const own = format.maximumFractionDigits !== undefined || format.maximumSignificantDigits !== undefined;
    return new Intl.NumberFormat(
      this.locale() ?? this.appLocale,
      own || styled ? format : { ...format, maximumFractionDigits: Math.max(digits, format.minimumFractionDigits ?? 0) },
    );
  });
  private readonly stepSize = computed(() => (this.step() > 0 ? this.step() : 1));
  protected readonly shown = computed(() => {
    const value = this.value();
    return value === null || value === undefined || Number.isNaN(value) ? '' : this.formatter().format(value);
  });
  protected readonly keyboard = computed(() => {
    // The number keyboards of an iPhone have no minus.
    if ((this.min() ?? 0) < 0) return 'text';
    return (this.formatter().resolvedOptions().maximumFractionDigits ?? 0) > 0 ? 'decimal' : 'numeric';
  });

  /** The field before a keyboard started to compose a word. */
  protected beforeWord = '';
  private timer: ReturnType<typeof setTimeout> | undefined;
  /** The button already went up or down while it was held, so its click does nothing more. */
  private repeated = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  /** Moves focus to the field. */
  focus(): void {
    this.field().nativeElement.focus();
  }

  protected canStep(direction: 1 | -1): boolean {
    if (this.disabled() || this.readonly()) return false;
    const value = this.value();
    if (value === null) return true;
    const limit = direction === 1 ? this.max() : this.min();
    return limit === undefined || (direction === 1 ? value < limit : value > limit);
  }

  /** Stops characters that no number has, before they show. */
  protected onBeforeInput(event: InputEvent): void {
    const { data } = event;
    // Without data something is deleted or undone. Words of a phone keyboard cannot be stopped, see `onWordEnd`.
    if (!data || event.isComposing || event.inputType === 'insertCompositionText') return;
    const field = this.field().nativeElement;
    const start = field.selectionStart ?? field.value.length;
    const end = field.selectionEnd ?? start;
    const before = field.value.slice(0, start);
    const after = field.value.slice(end);
    if (this.fits(before, data, after)) return;
    event.preventDefault();
    if (data.length === 1 || parseNumber(data, this.formatter()) === null) return;
    // Pasted with words or a unit around it: only the number goes in.
    const number = data.replace(/^[^\d\p{Nd}.,٫\-\u2212]+|[^\d\p{Nd}]+$/gu, '');
    if (!this.fits(before, number, after)) return;
    field.setRangeText(number, start, end, 'end');
    this.draft.set(field.value);
  }

  /** A phone keyboard may write a whole word at once. Without a number in it, the field goes back. */
  protected onWordEnd(event: CompositionEvent): void {
    if (this.fits('', event.data, '')) return;
    this.field().nativeElement.value = this.beforeWord;
    this.draft.set(this.beforeWord);
  }

  /** Whether `text` can be typed between `before` and `after`. */
  private fits(before: string, text: string, after: string): boolean {
    const parts = this.formatter().formatToParts(-12345.6);
    const sign = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
    const decimal = sign('decimal');
    // Signs of the format that are no letters, such as $ and %. A unit is written for people anyway.
    const signs = parts.map((part) => (part.type === 'integer' ? '' : part.value)).join('').replace(/\p{L}/gu, '');
    for (const character of text) {
      if (/[\p{Nd}\s]/u.test(character) || character.match(MINUS) || signs.includes(character)) continue;
      // The point of a number pad, and both ways to write an apostrophe.
      if ((character === '.' && decimal) || (/['’]/.test(character) && /['’]/.test(signs))) continue;
      return false;
    }
    const others = before + after;
    if (decimal && text.includes(decimal) && (others.includes(decimal) || text.split(decimal).length > 2)) return false;
    if (!text.match(MINUS)) return true;
    // One minus, before the first digit, and only when the number may go below zero.
    const [first, ...more] = (before + text).split(MINUS);
    return (this.min() ?? -1) < 0 && !others.match(MINUS) && more.length === 1 && !/\p{Nd}/u.test(first);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === 'Enter') {
      this.commit();
      return;
    }
    const large = this.largeStep();
    const steps: Record<string, number> = {
      ArrowUp: event.shiftKey ? large : 1,
      ArrowDown: event.shiftKey ? -large : -1,
      PageUp: large,
      PageDown: -large,
    };
    const count = steps[event.key];
    if (count === undefined) return;
    event.preventDefault();
    this.stepBy(count);
  }

  protected press(direction: 1 | -1): void {
    if (!this.repeated) this.stepBy(direction);
    this.repeated = false;
  }

  protected hold(direction: 1 | -1, event: PointerEvent): void {
    this.release();
    this.repeated = false;
    if (event.button !== 0) return;
    const repeat = () => {
      if (!this.canStep(direction)) {
        // A disabled button sends no click that would clear this.
        this.repeated = false;
        return;
      }
      this.repeated = true;
      this.stepBy(direction);
      this.timer = setTimeout(repeat, 60);
    };
    this.timer = setTimeout(repeat, 400);
  }

  protected release(): void {
    clearTimeout(this.timer);
  }

  /** Reads what was typed. Text that is not a number brings the last number back. */
  protected commit(): void {
    const draft = this.draft();
    if (draft === null) return;
    this.draft.set(null);
    if (draft.trim() === '') {
      this.value.set(null);
      return;
    }
    const parsed = parseNumber(draft, this.formatter());
    if (parsed === null) return;
    this.value.set(this.clamp(this.toShownDecimals(parsed)));
  }

  private stepBy(count: number): void {
    if (this.disabled() || this.readonly()) return;
    this.commit();
    const value = this.value();
    if (value === null) {
      this.value.set(this.clamp(0));
      return;
    }
    const step = this.stepSize();
    const start = this.min() ?? 0;
    const digits = Math.max(decimals(step), decimals(start));
    // A number between two steps goes to the next one: 7 becomes 10 in steps of 5.
    const position = round((value - start) / step, 8);
    const next = (count > 0 ? Math.floor(position) : Math.ceil(position)) + count;
    this.value.set(this.clamp(round(start + next * step, digits)));
  }

  /** So the value is what people see, not a longer number behind it. */
  private toShownDecimals(value: number): number {
    const { style, maximumFractionDigits } = this.formatter().resolvedOptions();
    if (maximumFractionDigits === undefined) return value;
    return round(value, maximumFractionDigits + (style === 'percent' ? 2 : 0));
  }

  private clamp(value: number): number {
    return Math.min(this.max() ?? Infinity, Math.max(this.min() ?? -Infinity, value));
  }
}
