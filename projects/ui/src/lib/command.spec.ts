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

describe('command', () => {
  afterEach(() => vi.restoreAllMocks());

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
