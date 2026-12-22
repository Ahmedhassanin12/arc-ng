import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ArcSegmented } from './segmented';

const OPTIONS = [
  { value: 'a', label: 'A' },
  { value: 'b', label: 'B' },
];

describe('ArcSegmented', () => {
  it('keeps the first option tabbable and hides the indicator when nothing is selected', () => {
    const fixture = TestBed.createComponent(ArcSegmented);
    fixture.componentRef.setInput('options', OPTIONS);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const radios = [...el.querySelectorAll('button')];
    expect(radios.map((r) => r.tabIndex)).toEqual([0, -1]);
    expect(radios.map((r) => r.getAttribute('aria-checked'))).toEqual(['false', 'false']);
    expect(el.querySelector('[aria-hidden="true"]')?.classList.contains('invisible')).toBe(true);
  });

  it('moves the tab stop and indicator to the selected option', () => {
    const fixture = TestBed.createComponent(ArcSegmented);
    fixture.componentRef.setInput('options', OPTIONS);
    fixture.componentRef.setInput('value', 'b');
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect([...el.querySelectorAll('button')].map((r) => r.tabIndex)).toEqual([-1, 0]);
    expect(el.querySelector('[aria-hidden="true"]')?.classList.contains('invisible')).toBe(false);
  });
});
