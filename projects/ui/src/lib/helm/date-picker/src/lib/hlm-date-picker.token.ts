import { inject, InjectionToken, type ValueProvider } from '@angular/core';
import { formatEditDate, formatShownDate } from './hlm-date-locale';
import { parseTypedDate } from './hlm-parse-date';

export interface HlmDatePickerConfig<T> {
  /**
   * If true, the date picker will close when a date is selected.
   */
  autoCloseOnSelect: boolean;

  /**
   * Defines how the date should be displayed in the UI.
   *
   * @param date
   * @param locale the picker's `locale`, or else the app's
   * @returns formatted date
   */
  formatDate: (date: T, locale?: string) => string;

  /**
   * Defines how the date should be displayed while the input is focused,
   * i.e. the format the user is expected to type in.
   *
   * @param date
   * @returns formatted date in the input/edit format
   */
  formatInputDate: (date: T, locale?: string) => string;

  /**
   * Defines how the date should be transformed before saving to model/form.
   *
   * @param date
   * @returns transformed date
   */
  transformDate: (date: T) => T;

  /**
   * Parse a user-entered string into a date.
   *
   * @param value the raw string from the input
   * @returns the parsed date, or `null` when the value can't be parsed
   */
  parseDate: (value: string, locale?: string) => T | null;
}

function getDefaultConfig<T>(): HlmDatePickerConfig<T> {
  return {
    formatDate: formatShownDate,
    formatInputDate: formatEditDate,
    transformDate: (date) => date,
    parseDate: (value, locale) => parseTypedDate(value, locale) as T | null,
    autoCloseOnSelect: false,
  };
}

const HlmDatePickerConfigToken = new InjectionToken<HlmDatePickerConfig<unknown>>(
  'HlmDatePickerConfig',
);

export function provideHlmDatePickerConfig<T>(
  config: Partial<HlmDatePickerConfig<T>>,
): ValueProvider {
  return { provide: HlmDatePickerConfigToken, useValue: { ...getDefaultConfig(), ...config } };
}

export function injectHlmDatePickerConfig<T>(): HlmDatePickerConfig<T> {
  const injectedConfig = inject(HlmDatePickerConfigToken, { optional: true });
  return injectedConfig ? (injectedConfig as HlmDatePickerConfig<T>) : getDefaultConfig();
}
