import { inject, InjectionToken, type ValueProvider } from '@angular/core';
import { formatEditList, formatShownList } from './hlm-date-locale';
import { parseTypedDate } from './hlm-parse-date';

export interface HlmDatePickerMultiConfig<T> {
  /**
   * If true, the date picker will close when the max selection of dates is reached.
   */
  autoCloseOnMaxSelection: boolean;

  /**
   * Defines how the date should be displayed in the UI.
   *
   * @param dates
   * @returns formatted date
   */
  formatDates: (dates: T[], locale?: string) => string;

  /**
   * Defines how the dates should be displayed while the input is focused,
   * i.e. the format the user is expected to type in.
   *
   * @param dates
   * @returns formatted dates in the input/edit format
   */
  formatInputDates: (dates: T[], locale?: string) => string;

  /**
   * Defines how the date should be transformed before saving to model/form.
   *
   * @param dates
   * @returns transformed date
   */
  transformDates: (dates: T[]) => T[];

  /**
   * Parse a user-entered string into a date.
   *
   * @param value the raw string from the input
   * @returns the parsed date, or `null` when the value can't be parsed
   */
  parseDate: (value: string, locale?: string) => T[] | null;
}

function getDefaultConfig<T>(): HlmDatePickerMultiConfig<T> {
  return {
    formatDates: formatShownList,
    formatInputDates: formatEditList,
    transformDates: (dates) => dates,
    autoCloseOnMaxSelection: false,
    parseDate: (value, locale) => {
      if (typeof value !== 'string') return null;

      const result = value.split(/[,;]/).map((part) => parseTypedDate(part, locale));
      return result.every((date) => date !== null) ? (result as T[]) : null;
    },
  };
}

const HlmDatePickerMultiConfigToken = new InjectionToken<HlmDatePickerMultiConfig<unknown>>(
  'HlmDatePickerMultiConfig',
);

export function provideHlmDatePickerMultiConfig<T>(
  config: Partial<HlmDatePickerMultiConfig<T>>,
): ValueProvider {
  return { provide: HlmDatePickerMultiConfigToken, useValue: { ...getDefaultConfig(), ...config } };
}

export function injectHlmDatePickerMultiConfig<T>(): HlmDatePickerMultiConfig<T> {
  const injectedConfig = inject(HlmDatePickerMultiConfigToken, { optional: true });
  return injectedConfig ? (injectedConfig as HlmDatePickerMultiConfig<T>) : getDefaultConfig();
}
