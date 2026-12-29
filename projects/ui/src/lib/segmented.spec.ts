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

  it('follows the reading direction with the left and right arrows', () => {
    const fixture = TestBed.createComponent(ArcSegmented);
    fixture.componentRef.setInput('options', [...OPTIONS, { value: 'c', label: 'C' }]);
    fixture.componentRef.setInput('value', 'a');
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const press = (key: string) => {
      el.dispatchEvent(new KeyboardEvent('keydown', { key }));
      return fixture.componentInstance.value();
    };

    expect(press('ArrowRight')).toBe('b');
    el.style.direction = 'rtl';
    expect(press('ArrowLeft')).toBe('c');
    expect(press('ArrowRight')).toBe('b');
  });

  it('reports that it was used only when focus leaves the whole group', () => {
    const fixture = TestBed.createComponent(ArcSegmented);
    fixture.componentRef.setInput('options', OPTIONS);
    fixture.detectChanges();
    let touched = 0;
    fixture.componentInstance.touch.subscribe(() => touched++);
    const [first, second] = fixture.nativeElement.querySelectorAll('button');
    first.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: second }));
    expect(touched).toBe(0);
    second.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    expect(touched).toBe(1);
  });

  it('keeps its value while it is disabled', () => {
    const fixture = TestBed.createComponent(ArcSegmented);
    fixture.componentRef.setInput('options', OPTIONS);
    fixture.componentRef.setInput('value', 'a');
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    el.querySelectorAll('button')[1].click();
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    expect(fixture.componentInstance.value()).toBe('a');
    expect(el.getAttribute('aria-disabled')).toBe('true');
  });

  it('leaves shortcuts of the browser alone', () => {
    const fixture = TestBed.createComponent(ArcSegmented);
    fixture.componentRef.setInput('options', OPTIONS);
    fixture.componentRef.setInput('value', 'a');
    fixture.detectChanges();
    const event = new KeyboardEvent('keydown', { key: 'ArrowRight', altKey: true, cancelable: true });
    fixture.nativeElement.dispatchEvent(event);
    expect(fixture.componentInstance.value()).toBe('a');
    expect(event.defaultPrevented).toBe(false);
  });

  it('ignores navigation keys when there are no options', () => {
    const fixture = TestBed.createComponent(ArcSegmented);
    fixture.componentRef.setInput('options', []);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    for (const key of ['ArrowRight', 'ArrowLeft', 'Home', 'End']) {
      expect(() => el.dispatchEvent(new KeyboardEvent('keydown', { key }))).not.toThrow();
    }
    expect(el.querySelector('[aria-hidden="true"]')?.classList.contains('invisible')).toBe(true);
    expect((el.querySelector('[aria-hidden="true"]') as HTMLElement).style.width).toBe('');
  });
});
