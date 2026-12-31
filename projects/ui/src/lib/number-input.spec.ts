import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ArcNumberInput, parseNumber } from './number-input';

function render(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(ArcNumberInput);
  document.body.appendChild(fixture.nativeElement);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const input = el.querySelector('input')!;
  const type = (text: string) => {
    input.value = text;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  const key = (name: string, init: KeyboardEventInit = {}) => {
    input.dispatchEvent(new KeyboardEvent('keydown', { key: name, cancelable: true, ...init }));
    fixture.detectChanges();
  };
  const leave = () => {
    input.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
  };
  const [minus, plus] = el.querySelectorAll('button');
  return { fixture, el, input, type, key, leave, minus, plus, value: () => fixture.componentInstance.value() };
}

describe('parseNumber', () => {
  const read = (text: string, locale = 'en-US', options: Intl.NumberFormatOptions = {}) =>
    parseNumber(text, new Intl.NumberFormat(locale, options));

  it('reads numbers as each language writes them', () => {
    expect(read('1,234.5')).toBe(1234.5);
    expect(read('1.234,5', 'de-DE')).toBe(1234.5);
    expect(read('1\u202f234,5', 'fr-FR')).toBe(1234.5);
    expect(read('1’234.5', 'de-CH')).toBe(1234.5);
    expect(read('12,34,567', 'en-IN')).toBe(1234567);
    expect(read('١٬٢٣٤٫٥', 'ar-EG')).toBe(1234.5);
    expect(read('−5')).toBe(-5);
    expect(read('.5')).toBe(0.5);
  });

  it('takes the point of a number pad where people write a comma', () => {
    expect(read('1.5', 'de-DE')).toBe(1.5);
    expect(read('1.5', 'fr-FR')).toBe(1.5);
  });

  it('reads currency, percent and units', () => {
    expect(read('$1,200.50', 'en-US', { style: 'currency', currency: 'USD' })).toBe(1200.5);
    expect(read('-$5', 'en-US', { style: 'currency', currency: 'USD' })).toBe(-5);
    expect(read('1.200,50 €', 'de-DE', { style: 'currency', currency: 'EUR' })).toBe(1200.5);
    expect(read('7%', 'en-US', { style: 'percent' })).toBe(0.07);
    expect(read('12 kg')).toBe(12);
  });

  it('reads back everything it writes', () => {
    for (const locale of ['en-US', 'de-DE', 'fr-FR', 'de-CH', 'en-IN', 'ar-EG', 'fa-IR', 'pt-PT', 'sv-SE', 'ja-JP']) {
      for (const value of [0, 7, -7, 1234.5, -98765.25, 1234567]) {
        const format = new Intl.NumberFormat(locale);
        expect(parseNumber(format.format(value), format), `${locale} ${format.format(value)}`).toBe(value);
      }
    }
  });

  it('refuses text that is not one clear number', () => {
    for (const text of ['', '-', '.', 'abc', '1e5', '1-2', '1.2.3', '1,2,3']) expect(read(text), text).toBeNull();
    // Written the English way in German: a wrong guess would be a thousand times off.
    expect(read('1,234.50', 'de-DE')).toBeNull();
  });
});

describe('ArcNumberInput', () => {
  afterEach(() => {
    vi.useRealTimers();
    TestBed.resetTestingModule();
    document.body.replaceChildren();
  });

  it('lets people type freely and corrects when they leave', () => {
    const { type, leave, input, value } = render({ min: 10, max: 5000, value: 20 });
    type('1');
    expect(value()).toBe(20);
    expect(input.value).toBe('1');
    type('1500');
    leave();
    expect(value()).toBe(1500);
    expect(input.value).toBe('1,500');
    type('3');
    leave();
    expect(value()).toBe(10);
    type('abc');
    leave();
    expect(value()).toBe(10);
    expect(input.value).toBe('10');
    type('');
    leave();
    expect(value()).toBeNull();
    expect(input.value).toBe('');
  });

  it('steps with the keyboard, without rounding errors, up to the limits', () => {
    const { key, value, plus } = render({ step: 0.1, value: 0.1, max: 1.5 });
    key('ArrowUp');
    key('ArrowUp');
    expect(value()).toBe(0.3);
    key('ArrowUp', { shiftKey: true });
    expect(value()).toBe(1.3);
    key('PageUp');
    expect(value()).toBe(1.5);
    expect(plus.disabled).toBe(true);
    key('PageDown');
    expect(value()).toBe(0.5);
  });

  it('goes to the next step from a number between two, and starts at the lowest when empty', () => {
    const between = render({ step: 5, value: 7 });
    between.key('ArrowUp');
    expect(between.value()).toBe(10);
    between.fixture.componentRef.setInput('value', 7);
    between.fixture.detectChanges();
    between.key('ArrowDown');
    expect(between.value()).toBe(5);
    const empty = render({ min: 3 });
    empty.key('ArrowUp');
    expect(empty.value()).toBe(3);
  });

  it('goes on while a button is held, and counts a press once', () => {
    vi.useFakeTimers();
    const { plus, value, fixture } = render({ value: 0, max: 5 });
    const pointer = (type: string) => plus.dispatchEvent(new MouseEvent(type, { button: 0 }));
    pointer('pointerdown');
    pointer('pointerup');
    plus.click();
    expect(value()).toBe(1);
    pointer('pointerdown');
    vi.advanceTimersByTime(400 + 60);
    pointer('pointerup');
    plus.click();
    expect(value()).toBe(3);
    vi.advanceTimersByTime(1000);
    expect(value()).toBe(3);
    pointer('pointerdown');
    vi.advanceTimersByTime(3000);
    fixture.detectChanges();
    expect(value()).toBe(5);
  });

  it('tells screen readers the number and its limits, and leaves the wheel alone', () => {
    const { input, value } = render({
      value: 1200,
      min: 0,
      max: 5000,
      label: 'Budget',
      format: { style: 'currency', currency: 'EUR' },
      locale: 'de-DE',
    });
    expect(input.getAttribute('role')).toBe('spinbutton');
    expect(input.getAttribute('aria-valuenow')).toBe('1200');
    expect(input.getAttribute('aria-valuemax')).toBe('5000');
    expect(input.getAttribute('aria-valuetext')).toBe('1.200,00\u00a0€');
    input.dispatchEvent(new WheelEvent('wheel', { deltaY: 100 }));
    expect(value()).toBe(1200);
  });

  it('cannot be changed while disabled or read-only', () => {
    for (const state of ['disabled', 'readonly']) {
      const { key, value, plus } = render({ value: 5, [state]: true });
      key('ArrowUp');
      expect(plus.disabled).toBe(true);
      expect(value()).toBe(5);
    }
  });

  /** Types or pastes at the end, or over everything, and says what the field then shows. */
  const enterText = (inputs: Record<string, unknown>, start: string, data: string, inputType = 'insertText') => {
    const { input, type } = render(inputs);
    type(start);
    input.setSelectionRange(start.length, start.length);
    const event = new InputEvent('beforeinput', { data, inputType, cancelable: true });
    input.dispatchEvent(event);
    return event.defaultPrevented ? input.value : start + data;
  };

  it('does not let letters in', () => {
    for (const letter of ['a', 'e', 'E', 'ش', '#', '/', '+']) expect(enterText({ step: 0.1 }, '12', letter), letter).toBe('12');
    for (const digit of ['3', '٣', '３']) expect(enterText({}, '12', digit)).toBe(`12${digit}`);
  });

  it('takes a point, a minus and the signs of the format only where they belong', () => {
    expect(enterText({ step: 0.1 }, '1', '.')).toBe('1.');
    expect(enterText({ step: 0.1 }, '1.5', '.')).toBe('1.5');
    expect(enterText({}, '1', '.')).toBe('1');
    expect(enterText({ step: 0.1, locale: 'de-DE' }, '1', ',')).toBe('1,');
    expect(enterText({ step: 0.1, locale: 'de-DE' }, '1', '.')).toBe('1.');
    expect(enterText({}, '', '-')).toBe('-');
    expect(enterText({}, '1', '-')).toBe('1');
    expect(enterText({}, '-', '-')).toBe('-');
    expect(enterText({ min: 0 }, '', '-')).toBe('');
    expect(enterText({}, '', '$')).toBe('');
    expect(enterText({ format: { style: 'currency', currency: 'USD' } }, '', '$')).toBe('$');
    expect(enterText({ format: { style: 'percent' } }, '5', '%')).toBe('5%');
  });

  it('pastes the number of a text, and nothing from text without one', () => {
    const paste = (text: string, inputs = {}) => enterText({ step: 0.01, ...inputs }, '', text, 'insertFromPaste');
    expect(paste('1,200.50')).toBe('1,200.50');
    expect(paste('$1,200.50')).toBe('1,200.50');
    expect(paste('Total: 12 kg')).toBe('12');
    for (const text of ['abc', '1e5', '1-2']) expect(paste(text), text).toBe('');
  });

  it('goes back when a phone keyboard writes a word', () => {
    const { input, type } = render({ value: 5 });
    input.dispatchEvent(new CompositionEvent('compositionstart'));
    type('5hello');
    input.dispatchEvent(new CompositionEvent('compositionend', { data: 'hello' }));
    expect(input.value).toBe('5');
    input.dispatchEvent(new CompositionEvent('compositionstart'));
    type('57');
    input.dispatchEvent(new CompositionEvent('compositionend', { data: '7' }));
    expect(input.value).toBe('57');
  });
});
