import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ApiPart } from '../site-content';
import { ApiTable } from './api-table';
import { PageToc, type TocEntry } from './page-toc';

@Component({
  imports: [PageToc],
  template: `
    <app-page-toc [entries]="entries()" />
    <section id="examples" style="height: 200px"></section>
    <section id="variants" style="height: 200px"></section>
    <section id="one-value" style="height: 200px"></section>
    <section id="api" style="height: 200px"></section>
  `,
})
class TocHost {
  readonly entries = signal<readonly TocEntry[]>([
    { id: 'examples', title: 'Examples', level: 0 },
    { id: 'variants', title: 'Variants', level: 1 },
    { id: 'one-value', title: 'One value', level: 2 },
    { id: 'api', title: 'Inputs and outputs', level: 0 },
  ]);
}

describe('PageToc', () => {
  let hostEl: HTMLElement | null = null;
  afterEach(() => {
    hostEl?.remove();
    hostEl = null;
    vi.restoreAllMocks();
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 });
  });

  it('marks the first entry current on initial render and updates on click, scroll, and entry changes', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(TocHost);
    hostEl = fixture.nativeElement as HTMLElement;
    document.body.append(hostEl);
    await fixture.whenStable();

    const links = () => [...(fixture.nativeElement as HTMLElement).querySelectorAll('a')];
    const currentText = () =>
      links()
        .find((a) => a.getAttribute('aria-current') === 'location')
        ?.textContent?.trim();

    expect(links().length).toBe(4);
    expect(currentText()).toBe('Examples');

    links()[2].click();
    await fixture.whenStable();
    expect(currentText()).toBe('One value');

    Object.defineProperty(window, 'scrollY', { configurable: true, value: 400 });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 500 });
    Object.defineProperty(document.documentElement, 'scrollHeight', { configurable: true, value: 2000 });
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      if (this.id === 'examples') return { top: -300 } as DOMRect;
      if (this.id === 'variants') return { top: -150 } as DOMRect;
      if (this.id === 'one-value') return { top: -20 } as DOMRect;
      if (this.id === 'api') return { top: 40 } as DOMRect;
      return { top: 0 } as DOMRect;
    });
    window.dispatchEvent(new Event('scroll'));
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(currentText()).toBe('Inputs and outputs');
    });

    fixture.componentInstance.entries.set([
      { id: 'examples', title: 'Overview', level: 0 },
      { id: 'api', title: 'API', level: 0 },
    ]);
    await fixture.whenStable();
    expect(currentText()).toBe('Overview');
  });
});

describe('ApiTable', () => {
  it('omits the Default column when no member has a default or is required', () => {
    const parts: readonly ApiPart[] = [
      {
        selector: 'hlm-combobox',
        members: [
          { name: 'disabled', kind: 'input', type: 'boolean', required: false, description: 'Disables the control.' },
          { name: 'search', kind: 'input', type: 'string', required: false, description: 'Current query.' },
        ],
      },
    ];
    const fixture = TestBed.createComponent(ApiTable);
    fixture.componentRef.setInput('parts', parts);
    fixture.detectChanges();

    const headers = [...(fixture.nativeElement as HTMLElement).querySelectorAll('thead th')].map((th) =>
      th.textContent?.trim(),
    );
    expect(headers).toEqual(['Name', 'Type', 'Description']);
  });

  it('shows the Default column with Required, default chip, and em-dash when defaults exist', () => {
    const parts: readonly ApiPart[] = [
      {
        selector: 'arc-demo',
        members: [
          { name: 'value', kind: 'input', type: 'string', required: true, description: 'Current value.' },
          { name: 'size', kind: 'input', type: "'sm' | 'md'", required: false, defaultValue: "'md'", description: 'Control size.' },
          { name: 'label', kind: 'input', type: 'string', required: false, description: 'Optional label.' },
        ],
      },
    ];
    const fixture = TestBed.createComponent(ApiTable);
    fixture.componentRef.setInput('parts', parts);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const headers = [...el.querySelectorAll('thead th')].map((th) => th.textContent?.trim());
    expect(headers).toEqual(['Name', 'Type', 'Default', 'Description']);
    const defaultCells = [...el.querySelectorAll('tbody tr')].map((tr) =>
      tr.querySelectorAll('td')[1]?.textContent?.trim(),
    );
    expect(defaultCells).toEqual(['Required', "'md'", '—']);
  });
});
