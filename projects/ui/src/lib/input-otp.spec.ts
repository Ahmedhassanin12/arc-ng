import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { HlmInputOtp } from '@arc-ng/ui/input-otp';

function render(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(HlmInputOtp);
  document.body.appendChild(fixture.nativeElement);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const input = el.querySelector('input')!;
  const done: string[] = [];
  fixture.componentInstance.completed.subscribe((code) => done.push(code));
  const type = (text: string) => {
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
  };
  const paste = (text: string) => {
    const event = new Event('paste', { bubbles: true, cancelable: true });
    Object.assign(event, { clipboardData: { getData: () => text } });
    input.dispatchEvent(event);
    fixture.detectChanges();
  };
  const boxes = () => [...el.querySelectorAll('brn-input-otp-slot')].map((slot) => slot.textContent?.trim()).join('|');
  return { fixture, el, input, done, type, paste, boxes, value: () => fixture.componentInstance.value() };
}

describe('HlmInputOtp', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    document.body.replaceChildren();
  });

  it('is one real field that phones can fill, read from left to right', () => {
    const { el, input } = render({ label: 'Code', groupSize: 3 });
    expect(el.querySelectorAll('input').length).toBe(1);
    expect(input.getAttribute('autocomplete')).toBe('one-time-code');
    expect(input.getAttribute('inputmode')).toBe('numeric');
    expect(input.getAttribute('aria-label')).toBe('Code');
    expect(el.querySelector('brn-input-otp')?.getAttribute('dir')).toBe('ltr');
    expect(el.querySelectorAll('brn-input-otp-slot').length).toBe(6);
  });

  it('drops what does not fit, keeps zeros at the start and says once when it is complete', () => {
    const { type, value, done, boxes } = render({ length: 4 });
    type('0a1');
    expect(value()).toBe('01');
    expect(boxes()).toBe('0|1||');
    type('0123');
    expect(done).toEqual(['0123']);
  });

  it('takes a pasted code with a dash or spaces', () => {
    const { paste, value, done } = render();
    paste(' 123-456 ');
    expect(value()).toBe('123456');
    expect(done).toEqual(['123456']);
  });

  it('takes Arabic digits, typed and pasted', () => {
    const { type, paste, value } = render({ length: 4 });
    type('١٢');
    expect(value()).toBe('12');
    paste('٤٣٢١');
    expect(value()).toBe('4321');
  });

  it('does not send a code by itself when the app fills it in', () => {
    const { fixture, done, boxes } = render({ length: 4 });
    fixture.componentRef.setInput('value', '9876');
    fixture.detectChanges();
    expect(boxes()).toBe('9|8|7|6');
    expect(done).toEqual([]);
    fixture.componentRef.setInput('value', '');
    fixture.detectChanges();
    expect(boxes()).toBe('|||');
  });

  it('hides the characters with mask, and marks a wrong code', () => {
    const { boxes, input } = render({ length: 3, value: '12', mask: true, forceInvalid: true });
    expect(boxes()).toBe('•|•|');
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });
});
