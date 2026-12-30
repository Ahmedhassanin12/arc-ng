import type { BooleanInput, NumberInput } from '@angular/cdk/coercion';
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
  numberAttribute,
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
import { HlmCalendarMulti } from '@arc-ng/ui/calendar';
import { HlmPopoverImports } from '@arc-ng/ui/popover';
import { isWithinBounds } from './hlm-date-bounds';
import { formatLocaleDate, formatShownList } from './hlm-date-locale';
import { HlmDatePopup } from './hlm-date-popup';
import { injectHlmDatePickerMultiConfig } from './hlm-date-picker-multi.token';

export const HLM_DATE_PICKER_MULTI_VALUE_ACCESSOR = {
  provide: NG_VALUE_ACCESSOR,
  useExisting: forwardRef(() => HlmDatePickerMulti),
  multi: true,
};

@Component({
  selector: 'hlm-date-picker-multi',
  exportAs: 'hlmDatePickerMulti',
  imports: [HlmPopoverImports, HlmCalendarMulti, HlmDatePopup],
  providers: [
    HLM_DATE_PICKER_MULTI_VALUE_ACCESSOR,
    provideBrnDatePicker(HlmDatePickerMulti),
    provideBrnLabelable(HlmDatePickerMulti),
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
        <hlm-calendar-multi
          class="rounded-none border-0"
          [date]="_mutableDate()"
          [captionLayout]="captionLayout()"
          [min]="minDate()"
          [max]="maxDate()"
          [minSelection]="minSelection()"
          [maxSelection]="maxSelection()"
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
export class HlmDatePickerMulti<T> implements BrnDatePickerBase<T[]>, ControlValueAccessor {
  private readonly _config = injectHlmDatePickerMultiConfig<T>();
  private readonly _dateAdapter = injectDateAdapter<T>();

  public readonly popover = viewChild.required(BrnPopover);

  private readonly _trigger = contentChild(BrnDatePickerTriggerToken);

  public readonly align = input<BrnPopoverAlign>('center');

  /** The header of the calendar: buttons that open grids (`drilldown`), menus, or only text. */
  public readonly captionLayout = input<
    'drilldown' | 'dropdown' | 'label' | 'dropdown-months' | 'dropdown-years'
  >('drilldown');

  /** The minimum date that can be selected.*/
  public readonly minDate = input<T>();

  /** The maximum date that can be selected. */
  public readonly maxDate = input<T>();

  /** The minimum selectable dates.  */
  public readonly minSelection = input<number, NumberInput>(undefined, {
    transform: numberAttribute,
  });

  /** The maximum selectable dates.  */
  public readonly maxSelection = input<number, NumberInput>(undefined, {
    transform: numberAttribute,
  });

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
  public readonly popupLabel = input('Choose dates');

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
  public readonly date = input<T[]>();

  protected readonly _mutableDate = linkedSignal(this.date);

  /** If true, the date picker will close when the max selection of dates is reached. */
  public readonly autoCloseOnMaxSelection = input<boolean, BooleanInput>(
    this._config.autoCloseOnMaxSelection,
    {
      transform: booleanAttribute,
    },
  );

  /** Defines how the date should be displayed in the UI.  */
  public readonly formatDates = input<(date: T[], locale?: string) => string>(this._config.formatDates);

  /** Defines how the date should be transformed before saving to model/form. */
  public readonly transformDates = input<(date: T[]) => T[]>(this._config.transformDates);

  protected readonly _popoverState = signal<BrnOverlayState | null>(null);

  protected readonly _disabled = linkedSignal(this.disabled);

  /** @internal The disabled state as a readonly signal */
  public readonly disabledState = this._disabled.asReadonly();

  public readonly formattedDate = computed(() => {
    const dates = this._mutableDate();
    if (!dates) return undefined;
    const locale = this.textLocale();
    // The default goes through the date library of the app. A format given by the app wins.
    return this.formatDates() === formatShownList
      ? dates.map((date) => formatLocaleDate(this._dateAdapter, locale, date)).join(', ')
      : this.formatDates()(dates, locale);
  });

  public readonly dateChange = output<T[]>();

  public readonly labelableId = computed(() => this._trigger()?.triggerId());

  public readonly hasDate = computed(() => !!this._mutableDate()?.length);

  /** @internal The current raw value, used by inputs to reformat on focus. */
  public readonly value = computed(() => this._mutableDate() ?? null);

  protected _onChange?: ChangeFn<T[]>;
  protected _onTouched?: TouchFn;

  protected _onStateChange(state: BrnOverlayState) {
    this._popoverState.set(state);
    if (state === 'closed') this._onTouched?.();
  }

  protected _handleChange(value: T[] | undefined) {
    if (value === undefined) return;

    if (this._disabled()) return;
    const transformedDate = value !== undefined ? this.transformDates()(value) : value;

    this._mutableDate.set(transformedDate);
    this._onChange?.(transformedDate);
    this.dateChange.emit(transformedDate);

    if (this.autoCloseOnMaxSelection() && this._mutableDate()?.length === this.maxSelection()) {
      this._popoverState.set('closed');
    }
  }

  /**
   * Commit dates to the picker. Updates the internal model, notifies form
   * controls, and emits `dateChange`. Intended to be called from a text input
   * that parses user-entered values. Pass `null` to clear the selection.
   * Too many dates, or one outside the limits, count as no selection.
   */
  public updateDate(value: T[] | null) {
    if (this._disabled()) return;
    const transformedDate =
      value && this._isAllowed(value) ? this.transformDates()(value) : undefined;

    this._mutableDate.set(transformedDate);
    this._onChange?.(transformedDate ?? []);
    this.dateChange.emit(transformedDate ?? []);
  }

  private _isAllowed(value: readonly T[]): boolean {
    if (value.length > (this.maxSelection() ?? Infinity)) return false;
    return value.every(
      (date) =>
        isWithinBounds(this._dateAdapter, date, this.minDate(), this.maxDate()) &&
        !this.dateDisabled()(date),
    );
  }

  public touched(): void {
    this._onTouched?.();
  }

  /** CONTROL VALUE ACCESSOR */
  public writeValue(value: T[] | null): void {
    this._mutableDate.set(value ? this.transformDates()(value) : undefined);
  }

  public registerOnChange(fn: ChangeFn<T[]>): void {
    this._onChange = fn;
  }

  public registerOnTouched(fn: TouchFn): void {
    this._onTouched = fn;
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
    this._onChange?.([]);
    this.dateChange.emit([]);
  }
}
