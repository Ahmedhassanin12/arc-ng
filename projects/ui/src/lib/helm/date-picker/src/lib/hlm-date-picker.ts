import type { BooleanInput } from '@angular/cdk/coercion';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  forwardRef,
  inject,
  input,
  linkedSignal,
  LOCALE_ID,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  type BrnDatePickerBase,
  BrnDatePickerTriggerToken,
  provideBrnDatePicker,
} from '@spartan-ng/brain/date-picker';
import { injectDateAdapter } from '@spartan-ng/brain/date-time';
import { BrnFieldControl, provideBrnLabelable } from '@spartan-ng/brain/field';
import type { ChangeFn, TouchFn } from '@spartan-ng/brain/forms';
import type { BrnOverlayState } from '@spartan-ng/brain/overlay';
import { BrnPopover, type BrnPopoverAlign } from '@spartan-ng/brain/popover';
import { HlmCalendar } from '@arc-ng/ui/calendar';
import { HlmPopoverImports } from '@arc-ng/ui/popover';
import { isWithinBounds } from './hlm-date-bounds';
import { formatLocaleDate, formatShownDate } from './hlm-date-locale';
import { HlmDatePopup } from './hlm-date-popup';
import { injectHlmDatePickerConfig } from './hlm-date-picker.token';

export const HLM_DATE_PICKER_VALUE_ACCESSOR = {
  provide: NG_VALUE_ACCESSOR,
  useExisting: forwardRef(() => HlmDatePicker),
  multi: true,
};

@Component({
  selector: 'hlm-date-picker',
  exportAs: 'hlmDatePicker',
  imports: [HlmPopoverImports, HlmCalendar, HlmDatePopup],
  providers: [
    HLM_DATE_PICKER_VALUE_ACCESSOR,
    provideBrnDatePicker(HlmDatePicker),
    provideBrnLabelable(HlmDatePicker),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [BrnFieldControl],
  host: { class: 'block' },
  template: `
    <hlm-popover
      [align]="align()"
      sideOffset="5"
      [state]="_popoverState()"
      (stateChanged)="_onStateChange($event)"
      [autoFocus]="false"
    >
      <ng-content />

      <hlm-popover-content
        class="w-fit max-h-[calc(100dvh-1rem)] overflow-y-auto p-0"
        [hlmDatePopup]="popupLabel()"
        *hlmPopoverPortal="let ctx"
      >
        <ng-content select="[hlmDatePickerHeader]" />
        <hlm-calendar
          class="rounded-none border-0"
          [captionLayout]="captionLayout()"
          [date]="_mutableDate()"
          [defaultFocusedDate]="_mutableDate() ?? defaultFocusedDate()"
          [min]="minDate()"
          [max]="maxDate()"
          [locale]="locale()"
          [monthLabel]="monthLabel()"
          [yearLabel]="yearLabel()"
          [previousLabel]="previousLabel()"
          [nextLabel]="nextLabel()"
          [dateDisabled]="dateDisabled()"
          [weekStartsOn]="weekStartsOn()"
          [highlightDays]="highlightDays()"
          [disabled]="_disabled()"
          (dateChange)="_handleChange($event)"
        />
        <ng-content select="[hlmDatePickerFooter]" />
      </hlm-popover-content>
    </hlm-popover>
  `,
})
export class HlmDatePicker<T> implements BrnDatePickerBase<T>, ControlValueAccessor {
  private readonly _config = injectHlmDatePickerConfig<T>();
  private readonly _dateAdapter = injectDateAdapter<T>();

  public readonly popover = viewChild.required(BrnPopover);

  private readonly _trigger = contentChild(BrnDatePickerTriggerToken);

  public readonly align = input<BrnPopoverAlign>('center');

  /** The header of the calendar: buttons that open grids (`drilldown`), menus, or only text. */
  public readonly captionLayout = input<
    'drilldown' | 'dropdown' | 'label' | 'dropdown-months' | 'dropdown-years'
  >('drilldown');

  /** The minimum date that can be selected. */
  public readonly minDate = input<T>();

  /** The maximum date that can be selected. */
  public readonly maxDate = input<T>();

  /** Language of the calendar and of the shown and typed date, such as `de` or `ar-EG`. */
  public readonly locale = input<string>();

  private readonly _appLocale = inject(LOCALE_ID);

  /** @internal The language of the date as text: `locale`, or else that of the app. */
  public readonly textLocale = computed(() => this.locale() || this._appLocale);

  /** Accessible name of the month button or menu. Without it, `Month` in the calendar's language. */
  public readonly monthLabel = input<string>();

  /** Accessible name of the year button or menu. Without it, `Year` in the calendar's language. */
  public readonly yearLabel = input<string>();

  /** Accessible name of the previous month button. Without it, the calendar's own words. */
  public readonly previousLabel = input<string>();

  /** Accessible name of the next month button. Without it, the calendar's own words. */
  public readonly nextLabel = input<string>();

  /** The accessible name of the popover. */
  public readonly popupLabel = input('Choose date');

  /** Days that cannot be chosen, by click or by typing. */
  public readonly dateDisabled = input<(date: T) => boolean>(() => false);

  /** The first day of the week, from 0 for Sunday. */
  public readonly weekStartsOn = input<number | undefined>();

  /** Days that carry a dot. */
  public readonly highlightDays = input<T[]>([]);

  /** Determine if the date picker is disabled. */
  public readonly disabled = input<boolean, BooleanInput>(false, {
    transform: booleanAttribute,
  });

  /** The selected value. */
  public readonly date = input<T>();

  /** The date the calendar focuses on first open when no date is selected. */
  public readonly defaultFocusedDate = input<T>();

  protected readonly _mutableDate = linkedSignal(this.date);

  /** If true, the date picker will close when a date is selected. */
  public readonly autoCloseOnSelect = input<boolean, BooleanInput>(this._config.autoCloseOnSelect, {
    transform: booleanAttribute,
  });

  /** Defines how the date should be displayed in the UI.  */
  public readonly formatDate = input<(date: T, locale?: string) => string>(this._config.formatDate);

  /** Defines how the date should be transformed before saving to model/form. */
  public readonly transformDate = input<(date: T) => T>(this._config.transformDate);

  protected readonly _popoverState = signal<BrnOverlayState | null>(null);

  protected readonly _disabled = linkedSignal(this.disabled);

  /** @internal The disabled state as a readonly signal */
  public readonly disabledState = this._disabled.asReadonly();

  public readonly formattedDate = computed(() => {
    const date = this._mutableDate();
    if (!date) return undefined;
    const locale = this.textLocale();
    // The default goes through the date library of the app. A format given by the app wins.
    return this.formatDate() === formatShownDate
      ? formatLocaleDate(this._dateAdapter, locale, date)
      : this.formatDate()(date, locale);
  });

  public readonly dateChange = output<T | null>();

  public readonly labelableId = computed(() => this._trigger()?.triggerId());

  public readonly hasDate = computed(() => !!this._mutableDate());

  /** @internal The current raw value, used by inputs to reformat on focus. */
  public readonly value = computed(() => this._mutableDate() ?? null);

  protected _onChange?: ChangeFn<T | null>;
  protected _onTouched?: TouchFn;

  protected _onStateChange(state: BrnOverlayState) {
    this._popoverState.set(state);
    if (state === 'closed') this._onTouched?.();
  }

  protected _handleChange(value: T | undefined) {
    if (this._disabled()) return;
    this.updateDate(value ?? null);

    if (this.autoCloseOnSelect()) {
      this._popoverState.set('closed');
    }
  }

  /**
   * Commit a date to the picker. Updates the internal model, notifies form
   * controls, and emits `dateChange`. Unlike `_handleChange`, this does not
   * close the popover - it's intended to be called from a text input that
   * is parsing user-entered values while typing. A date outside the limits
   * counts as no date.
   */
  public updateDate(value: T | null) {
    if (this._disabled()) return;
    const isAllowed =
      value != null &&
      isWithinBounds(this._dateAdapter, value, this.minDate(), this.maxDate()) &&
      !this.dateDisabled()(value);
    const transformedDate = isAllowed ? this.transformDate()(value) : undefined;

    this._mutableDate.set(transformedDate);
    this._onChange?.(transformedDate ?? null);
    this.dateChange.emit(transformedDate ?? null);
  }

  /** CONTROL VALUE ACCESSOR */
  public writeValue(value: T | null): void {
    this._mutableDate.set(value ? this.transformDate()(value) : undefined);
  }

  public registerOnChange(fn: ChangeFn<T | null>): void {
    this._onChange = fn;
  }

  public registerOnTouched(fn: TouchFn): void {
    this._onTouched = fn;
  }

  public touched(): void {
    this._onTouched?.();
  }

  public setDisabledState(isDisabled: boolean): void {
    this._disabled.set(isDisabled);
  }

  public open() {
    this._popoverState.set('open');
  }

  public close() {
    this._popoverState.set('closed');
  }

  public reset() {
    this._mutableDate.set(undefined);
    this._onChange?.(null);
    this.dateChange.emit(null);
  }
}
