import { ChangeDetectionStrategy, Component, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { HlmDatePickerImports, HlmDateRangePicker } from '@arc-ng/ui';
import { beforeEach, describe, expect, it } from 'vitest';

// Here and not beside the component, because the tests in projects/ui cannot render a field inside a component.
const day = (date: number, month = 0) => new Date(2026, month, date);

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmDatePickerImports, ReactiveFormsModule],
  template: `
    <hlm-date-picker id="single" [formControl]="single" [minDate]="min" [maxDate]="max"><hlm-date-picker-input /></hlm-date-picker>
    <hlm-date-picker-multi id="multi" [formControl]="multi" [maxSelection]="1"><hlm-date-multi-input /></hlm-date-picker-multi>
    <hlm-date-range-picker id="range" [formControl]="range" [maxDate]="max"><hlm-date-range-input /></hlm-date-range-picker>
    <hlm-month-year-picker id="month" [formControl]="month" [minDate]="min" [maxDate]="max"><hlm-month-year-input /></hlm-month-year-picker>
  `,
})
class Pickers {
  readonly min = day(10);
  readonly max = day(20);
  readonly single = new FormControl<Date | null>(null);
  readonly multi = new FormControl<Date[]>([]);
  readonly range = new FormControl<[Date, Date] | null>(null);
  readonly month = new FormControl<Date | null>(null);
  readonly rangePicker = viewChild.required<HlmDateRangePicker<Date>>(HlmDateRangePicker);
}

describe('Date picker text inputs', () => {
  let pickers: Pickers;
  let type: (picker: string, text?: string) => Promise<string>;

  beforeEach(async () => {
    const fixture = TestBed.createComponent(Pickers);
    await fixture.whenStable();
    pickers = fixture.componentInstance;
    type = async (picker, text) => {
      const field: HTMLInputElement = fixture.nativeElement.querySelector(`#${picker} input`);
      field.dispatchEvent(new Event('focus'));
      if (text !== undefined) {
        field.value = text;
        field.dispatchEvent(new Event('input'));
      }
      field.dispatchEvent(new Event('blur'));
      await fixture.whenStable();
      return field.value;
    };
  });

  it('accept a typed date within the limits, which count as whole days', async () => {
    await type('single', 'Jan 20 2026');
    expect(pickers.single.value).toEqual(day(20));
    await type('month', '01/2026');
    expect(pickers.month.value).toEqual(day(1));
    await type('range', 'Jan 12 2026 - Jan 18 2026');
    expect(pickers.range.value).toEqual([day(12), day(18)]);
    await type('multi', '12/01/2026');
    expect(pickers.multi.value).toEqual([day(12)]);
  });

  it('refuse one the calendar would not allow, and keep the text to correct', async () => {
    expect(await type('single', 'Dec 25 2030')).toBe('Dec 25 2030');
    expect(pickers.single.value).toBeNull();
    await type('single', 'Jan 9 2026');
    expect(pickers.single.value).toBeNull();
    await type('month', '02/2026');
    expect(pickers.month.value).toBeNull();
    await type('multi', '12/01/2026, 13/01/2026');
    expect(pickers.multi.value).toEqual([]);
    for (const text of ['Jan 18 2026 - Jan 12 2026', 'Jan 18 2026 - Jan 25 2026', 'Jan 12 2026 - Jna 18 2026']) {
      expect(await type('range', text)).toBe(text);
      expect(pickers.range.value).toBeNull();
    }
  });

  it('read a typed date as that day, and never as another one', async () => {
    for (const text of ['2026-01-14', '2026/1/14', '01/14/2026', '14 January 2026', 'Wed Jan 14 2026']) {
      await type('single', text);
      expect(pickers.single.value, text).toEqual(day(14));
    }
    for (const text of ['Jan 32 2026', '2026-02-30', '14/01/2026', 'Jan 2026', '14 Jan', '14']) {
      expect(await type('single', text)).toBe(text);
      expect(pickers.single.value, text).toBeNull();
    }
    await type('range', '2026-01-12 - 2026-01-18');
    expect(pickers.range.value).toEqual([day(12), day(18)]);
  });

  it('leave the value alone when nobody typed', async () => {
    const afternoon = new Date(2026, 0, 15, 14, 30);
    pickers.single.setValue(afternoon);
    await type('single');
    expect(pickers.single.value).toEqual(afternoon);
    expect(pickers.single.dirty).toBe(false);
    expect(pickers.single.touched).toBe(true);

    await type('single', 'Jan 16 2026');
    expect(pickers.single.value).toEqual(day(16));
    await type('single', '');
    expect(pickers.single.value).toBeNull();
  });

  it('show nothing after only half a range was chosen', () => {
    const picker = pickers.rangePicker() as unknown as {
      _handleStartDayChange(date: Date): void;
      _onStateChange(state: 'closed'): void;
      formattedDate(): string | undefined;
    };
    picker._handleStartDayChange(day(12));
    expect(picker.formattedDate()).toBe('Mon Jan 12 2026');
    picker._onStateChange('closed');
    expect(picker.formattedDate()).toBeUndefined();
  });
});
