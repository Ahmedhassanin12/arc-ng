import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { ArcPagination } from './pagination';

function render(inputs: Record<string, unknown>) {
  const fixture = TestBed.createComponent(ArcPagination);
  document.body.appendChild(fixture.nativeElement);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const slots = () => [...el.querySelectorAll('ol > li')].map((li) => li.textContent?.trim() || '…').join(' ');
  const button = (name: string) => el.querySelector<HTMLButtonElement>(`button[aria-label="${name}"]`)!;
  const press = (name: string) => {
    button(name).focus();
    button(name).click();
    fixture.detectChanges();
    TestBed.tick();
  };
  return { fixture, el, slots, button, press, page: () => fixture.componentInstance.page() };
}

describe('ArcPagination', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    document.body.replaceChildren();
  });

  it('keeps the same number of slots on every page, and never hides a single page', () => {
    const { fixture, slots, el } = render({ totalItems: 200 });
    for (let page = 1; page <= 20; page++) {
      fixture.componentRef.setInput('page', page);
      fixture.detectChanges();
      expect(el.querySelectorAll('ol > li').length, `page ${page}`).toBe(7);
      expect(el.querySelector('[aria-current="page"]')?.textContent?.trim()).toBe(String(page));
      const shown = slots().split(' ');
      shown.forEach((slot, i) => {
        if (slot === '…') expect(Number(shown[i + 1]) - Number(shown[i - 1]), slots()).toBeGreaterThan(2);
        else if (i > 0 && shown[i - 1] !== '…') expect(Number(slot) - Number(shown[i - 1]), slots()).toBe(1);
      });
    }
    fixture.componentRef.setInput('page', 10);
    fixture.detectChanges();
    expect(slots()).toBe('1 … 9 10 11 … 20');
  });

  it('shows every page when they fit, and one page when there is nothing', () => {
    expect(render({ totalItems: 70 }).slots()).toBe('1 2 3 4 5 6 7');
    const empty = render({ totalItems: 0 });
    expect(empty.slots()).toBe('1');
    expect(empty.el.textContent).toContain('0 to 0 of 0');
    expect(empty.button('Next page').getAttribute('aria-disabled')).toBe('true');
  });

  it('keeps focus on the pressed page, and on Next when it reaches the end', () => {
    const { press, page } = render({ totalItems: 200, page: 10 });
    press('Page 11');
    expect(page()).toBe(11);
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Page 11');
    press('Page 20');
    press('Page 19');
    press('Next page');
    expect(page()).toBe(20);
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Next page');
    press('Next page');
    expect(page()).toBe(20);
  });

  it('moves to the last page when a filter leaves fewer, but waits while there are no items', () => {
    const { fixture, page } = render({ totalItems: 0, page: 5 });
    TestBed.tick();
    expect(page()).toBe(5);
    fixture.componentRef.setInput('totalItems', 100);
    fixture.detectChanges();
    expect(page()).toBe(5);
    fixture.componentRef.setInput('totalItems', 25);
    fixture.detectChanges();
    expect(page()).toBe(3);
  });

  it('stays with the first shown item when the page size changes', () => {
    const { fixture, page } = render({ totalItems: 200, page: 6, showPageSize: true, pageSizes: [10, 25] });
    (fixture.componentInstance as unknown as { setPageSize(size: number): void }).setPageSize(25);
    fixture.detectChanges();
    expect(fixture.componentInstance.pageSize()).toBe(25);
    expect(page()).toBe(3);
  });

  it('does nothing while disabled', () => {
    const { press, page } = render({ totalItems: 100, page: 2, disabled: true });
    press('Next page');
    press('Page 1');
    expect(page()).toBe(2);
  });

  it('shows only the parts you ask for', () => {
    const { fixture, el } = render({ totalItems: 240 });
    const parts = () => [
      !!el.querySelector('p'),
      !!el.querySelector('hlm-select'),
      !!el.querySelector('ol'),
      !!el.querySelector('arc-number-input'),
    ];
    expect(parts()).toEqual([true, false, true, false]);
    for (const [name, value] of Object.entries({ showRange: false, showPageSize: true, showPages: false, showJump: true })) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
    expect(parts()).toEqual([false, true, false, true]);
    expect(el.querySelector('nav')?.textContent).toContain('Page 1 of 24');
  });

  it('jumps to a typed page with Enter or the button, and never past the last', () => {
    const { fixture, el, page } = render({ totalItems: 240, showJump: true });
    const input = el.querySelector('input')!;
    const go = [...el.querySelectorAll('button')].find((button) => button.textContent?.trim() === 'Go')!;
    const type = (text: string) => {
      input.value = text;
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };
    const enter = () => {
      const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
      input.dispatchEvent(event);
      fixture.detectChanges();
      return event;
    };
    expect(el.querySelector('label')?.htmlFor).toBe(input.id);
    type('12');
    expect(page()).toBe(1);
    expect(enter().defaultPrevented).toBe(true);
    expect(page()).toBe(12);
    expect(input.value).toBe('');

    type('99');
    input.dispatchEvent(new Event('blur'));
    go.click();
    fixture.detectChanges();
    expect(page()).toBe(24);
    go.click();
    enter();
    expect(page()).toBe(24);
  });
});
