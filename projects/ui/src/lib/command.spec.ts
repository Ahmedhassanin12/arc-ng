import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HlmCommandImports } from '@arc-ng/ui/command';

@Component({
  imports: [HlmCommandImports],
  template: `
    <hlm-command>
      <hlm-command-list>
        <button hlmCommandItem value="customers">Customers</button>
        <button hlmCommandItem value="invoices">Invoices</button>
      </hlm-command-list>
    </hlm-command>
  `,
})
class Palette {}

@Component({
  imports: [HlmCommandImports],
  template: `
    <hlm-command>
      <hlm-command-input />
      <hlm-command-list>
        <button hlmCommandItem value="customers" (selected)="ran.push('customers')">Customers</button>
        <button hlmCommandItem value="invoices" (selected)="ran.push('invoices')">Invoices</button>
      </hlm-command-list>
    </hlm-command>
  `,
})
class SearchPalette {
  readonly ran: string[] = [];
}

describe('command', () => {
  afterEach(() => vi.restoreAllMocks());

  it('runs nothing with Enter when the search finds nothing', async () => {
    const fixture = TestBed.createComponent(SearchPalette);
    await fixture.whenStable();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const { ran } = fixture.componentInstance;
    const search = async (text: string) => {
      input.value = text;
      input.dispatchEvent(new Event('input'));
      await fixture.whenStable();
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    };
    await search('zzz');
    expect(ran).toEqual([]);
    expect(input.hasAttribute('aria-activedescendant')).toBe(false);

    await search('inv');
    await search('');
    expect(ran).toEqual(['invoices', 'customers']);
  });

  it('scrolls its own list, never the page', async () => {
    const page = vi.fn();
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = page;
    try {
      const fixture = TestBed.createComponent(Palette);
      await fixture.whenStable();
      const el = fixture.nativeElement as HTMLElement;
      const list = el.querySelector('[data-slot=command-list]') as HTMLElement;
      const last = el.querySelectorAll('button')[1];
      vi.spyOn(list, 'getBoundingClientRect').mockReturnValue({ top: 0, bottom: 40 } as DOMRect);
      vi.spyOn(last, 'getBoundingClientRect').mockReturnValue({ top: 40, bottom: 80 } as DOMRect);
      list.scrollTop = 0; // jsdom lets it go below zero while loading
      last.scrollIntoView({ block: 'nearest' });
      expect(list.scrollTop).toBe(44);
      expect(page).not.toHaveBeenCalled();
    } finally {
      Element.prototype.scrollIntoView = original;
    }
  });
});
