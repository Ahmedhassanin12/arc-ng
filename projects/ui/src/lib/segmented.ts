import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  output,
  viewChildren,
} from '@angular/core';
import { BrnFieldA11yService, BrnFieldControl } from '@spartan-ng/brain/field';

export interface SegmentOption<T extends string = string> {
  value: T;
  label: string;
}

/**
 * Accessible segmented control (radio group) with a sliding indicator.
 * Arrow keys move the selection, Home/End jump to the ends.
 * Works with `formControl`, `ngModel` and `formField`.
 *
 * @example <arc-segmented [options]="periods" [(value)]="period" label="Period" />
 */
@Component({
  selector: 'arc-segmented',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [BrnFieldControl],
  host: {
    role: 'radiogroup',
    '[attr.aria-label]': 'label()',
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.aria-invalid]': 'invalid() || null',
    '[attr.aria-describedby]': 'field?.describedBy()',
    class:
      'relative inline-grid auto-cols-fr grid-flow-col rounded-md border border-outline bg-card p-0.5 text-sm select-none aria-disabled:opacity-50 aria-invalid:border-danger aria-invalid:ring-3 aria-invalid:ring-danger/20',
    '(keydown)': 'onKeydown($event)',
    '(focusout)': 'onFocusout($event)',
  },
  template: `
    <span
      aria-hidden="true"
      [class.invisible]="!hasSelection() || options().length === 0"
      class="absolute inset-y-0.5 start-0.5 translate-x-(--arc-segment) rounded-sm bg-accent transition-transform duration-(--duration-spring) ease-spring rtl:-translate-x-(--arc-segment)"
      [style.width]="options().length ? 'calc((100% - 0.25rem) / ' + options().length + ')' : null"
      [style.--arc-segment]="selectedIndex() * 100 + '%'"
    ></span>
    @for (opt of options(); track opt.value; let i = $index) {
      <button
        #btn
        type="button"
        role="radio"
        [attr.aria-checked]="opt.value === value()"
        [disabled]="disabled()"
        [tabIndex]="i === selectedIndex() ? 0 : -1"
        (click)="value.set(opt.value)"
        class="cursor-pointer relative z-10 rounded-sm px-3 py-1 font-medium hover:text-foreground active:bg-hover disabled:cursor-not-allowed disabled:active:bg-transparent pointer-coarse:min-h-11 transition-colors duration-(--duration-fast) outline-none focus-visible:ring-2 focus-visible:ring-ring"
        [class.text-foreground]="opt.value === value()"
        [class.text-muted-foreground]="opt.value !== value()"
      >
        {{ opt.label }}
      </button>
    }
  `,
})
export class ArcSegmented<T extends string = string> {
  /** Options to choose from. */
  readonly options = input.required<SegmentOption<T>[]>();
  /** Selected value (two-way bindable). */
  readonly value = model<T>();
  /** Accessible name for the group. */
  readonly label = input('Options');
  /** Shows the choice without letting it change. A form sets this for you. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Emits when focus leaves the control. A form then counts it as touched. */
  readonly touch = output<void>();

  /** Help and error text of the `hlm-field` around it are read out too. */
  protected readonly field = inject(BrnFieldA11yService, { optional: true });
  /** True once the form should show the error, which is after the control was used. */
  protected readonly invalid = inject(BrnFieldControl).spartanInvalid;

  private readonly buttons = viewChildren<ElementRef<HTMLButtonElement>>('btn');

  protected readonly hasSelection = computed(() =>
    this.options().some((o) => o.value === this.value()),
  );

  /** Selected option, or the first one so the group stays reachable by keyboard. */
  protected readonly selectedIndex = computed(() =>
    Math.max(0, this.options().findIndex((o) => o.value === this.value())),
  );

  protected onFocusout(e: FocusEvent) {
    // Moving from one option to the next stays inside.
    if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node | null)) this.touch.emit();
  }

  protected onKeydown(e: KeyboardEvent) {
    if (this.disabled()) return;
    // Alt with an arrow goes back in the browser.
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const n = this.options().length;
    if (n === 0) return;
    const i = this.selectedIndex();
    const rtl = getComputedStyle(e.currentTarget as HTMLElement).direction === 'rtl';
    const [forward, back] = rtl ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
    const next =
      e.key === forward || e.key === 'ArrowDown'
        ? (i + 1) % n
        : e.key === back || e.key === 'ArrowUp'
          ? (i - 1 + n) % n
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? n - 1
              : -1;
    if (next < 0) return;
    e.preventDefault();
    this.value.set(this.options()[next].value);
    this.buttons()[next]?.nativeElement.focus();
  }
}
