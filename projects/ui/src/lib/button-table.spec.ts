import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { HlmBadgeImports } from '@arc-ng/ui/badge';
import { HlmButtonImports } from '@arc-ng/ui/button';
import { HlmTableImports } from '@arc-ng/ui/table';

@Component({
  imports: [HlmButtonImports],
  template: `
    <form (submit)="sent = sent + 1; $event.preventDefault()">
      <button hlmBtn type="submit" [loading]="loading()" (click)="pressed = pressed + 1"><i>+</i> Save changes</button>
    </form>
    <a hlmBtn href="#next" [loading]="loading()" (click)="pressed = pressed + 1">Next</a>
    <button hlmBtn class="absolute" aria-disabled="true" [loading]="loading()">Own</button>
    <button hlmBtn class="absolute" loading>Placed</button>
  `,
})
class Buttons {
  readonly loading = signal(false);
  pressed = 0;
  sent = 0;
}

describe('a loading button', () => {
  async function show() {
    const fixture = TestBed.createComponent(Buttons);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    return { app: fixture.componentInstance, settle: () => fixture.whenStable(), save: el.querySelector('button')!, next: el.querySelector('a')!, all: el.querySelectorAll<HTMLElement>('[hlmBtn]') };
  }

  it('keeps its name, its contents and the focus', async () => {
    const { app, save, settle } = await show();
    const contents = save.innerHTML;
    save.focus();
    app.loading.set(true);
    await settle();
    // The same contents give the same width, and see-through text is still read out.
    expect(save.innerHTML).toBe(contents);
    expect(save.classList.contains('text-transparent!')).toBe(true);
    expect(save.querySelector('i')!.closest('[hidden], [aria-hidden=true], .invisible')).toBeNull();
    expect(save.hasAttribute('disabled')).toBe(false);
    expect(document.activeElement).toBe(save);
    expect([save.getAttribute('aria-busy'), save.getAttribute('aria-disabled')]).toEqual(['true', 'true']);

    app.loading.set(false);
    await settle();
    expect(save.classList.contains('text-transparent!')).toBe(false);
    expect([save.getAttribute('aria-busy'), save.getAttribute('aria-disabled')]).toEqual([null, null]);
  });

  it('does nothing when pressed, and works again afterwards', async () => {
    const { app, save, next, settle } = await show();
    app.loading.set(true);
    await settle();
    save.click();
    const press = new MouseEvent('click', { bubbles: true, cancelable: true });
    next.dispatchEvent(press);
    expect([app.pressed, app.sent, press.defaultPrevented]).toEqual([0, 0, true]);

    app.loading.set(false);
    await settle();
    save.click();
    expect([app.pressed, app.sent]).toEqual([1, 1]);
  });

  it('leaves your own attributes and position alone', async () => {
    const { app, all, settle } = await show();
    expect(all[2].getAttribute('aria-disabled')).toBe('true');
    expect(all[3].getAttribute('aria-busy')).toBe('true');
    expect(all[3].classList.contains('absolute')).toBe(true);
    expect(all[3].classList.contains('relative')).toBe(false);

    app.loading.set(true);
    await settle();
    app.loading.set(false);
    await settle();
    expect(all[2].getAttribute('aria-busy')).toBeNull();
    expect(all[2].getAttribute('aria-disabled')).toBe('true');
  });
});

@Component({
  imports: [HlmBadgeImports],
  template: `<span hlmBadge variant="success">Paid</span><span hlmBadge variant="warning">Due</span>`,
})
class Badges {}

it('colours a status badge with its own pair of tokens', async () => {
  const fixture = TestBed.createComponent(Badges);
  await fixture.whenStable();
  const badges = [...fixture.nativeElement.querySelectorAll('[data-slot=badge]')] as HTMLElement[];
  // The contrast of these pairs is tested with the tokens.
  expect(badges.map((badge) => [...badge.classList].filter((name) => /^(bg|text)-(success|warning)/.test(name)))).toEqual([
    ['bg-success-soft', 'text-success'],
    ['bg-warning-soft', 'text-warning'],
  ]);
});

@Component({
  imports: [HlmTableImports],
  template: `
    <div hlmTableContainer>
      <table hlmTable aria-label="Invoices">
        <thead hlmTHead><tr hlmTr><th hlmTh>Invoice</th><th hlmTh>Total</th></tr></thead>
        <tbody hlmTBody><tr hlmTr><th hlmTh scope="row">INV-2041</th><td hlmTd>$480</td></tr></tbody>
      </table>
    </div>
  `,
})
class Invoices {}

it('names columns and rows, and lets the keyboard scroll a table that is too wide', async () => {
  let resized = () => {};
  vi.stubGlobal('ResizeObserver', class {
    constructor(callback: () => void) { resized = callback; }
    observe() {}
    disconnect() {}
  });
  const fixture = TestBed.createComponent(Invoices);
  await fixture.whenStable();
  const el: HTMLElement = fixture.nativeElement;
  expect([...el.querySelectorAll('th')].map((head) => head.getAttribute('scope'))).toEqual(['col', 'col', 'row']);

  const container = el.querySelector('div')!;
  let width = 300;
  Object.defineProperties(container, { scrollWidth: { get: () => width }, clientWidth: { value: 300 } });
  resized();
  await fixture.whenStable();
  expect(container.hasAttribute('tabindex')).toBe(false);
  width = 600;
  resized();
  await fixture.whenStable();
  expect([container.getAttribute('tabindex'), container.getAttribute('role')]).toEqual(['0', 'group']);
  // A focused box with no name says nothing, so it takes the name of its table.
  expect(container.getAttribute('aria-label')).toBe('Invoices');
  vi.unstubAllGlobals();
});
