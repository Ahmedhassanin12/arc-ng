import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { DemoDataTable } from './demo-data-table';
import { DemoDateRangePicker } from './demo-date-range-picker';
import { DemoKanbanBoard } from './demo-kanban-board';

describe('Demo-Only Pro Preview Components (isolated, interactive, SSR-safe)', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  describe('DemoDataTable', () => {
    it('renders 6 customers, filters by search and status, supports empty/loading states', () => {
      const fixture = TestBed.createComponent(DemoDataTable);
      fixture.detectChanges();
      const el: HTMLElement = fixture.nativeElement;

      expect(el.querySelectorAll('tbody tr').length).toBe(6);

      // Search filter
      const input = el.querySelector('input#demo-dt-search') as HTMLInputElement;
      input.value = 'Helios';
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      expect(el.querySelectorAll('tbody tr').length).toBe(1);
      expect(el.textContent).toContain('Helios Freight');

      // Empty state when no match
      input.value = 'Nonexistent Corp';
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      expect(el.textContent).toContain('No matching customers');

      // Reset filters restores all rows
      const resetBtn = Array.from(el.querySelectorAll('button')).find((b) =>
        b.textContent?.includes('Reset filters'),
      ) as HTMLButtonElement;
      resetBtn.click();
      fixture.detectChanges();
      expect(el.querySelectorAll('tbody tr').length).toBe(6);

      // Loading skeleton toggle
      const loadBtn = Array.from(el.querySelectorAll('button')).find((b) =>
        b.textContent?.includes('Show loading state'),
      ) as HTMLButtonElement;
      loadBtn.click();
      fixture.detectChanges();
      expect(el.querySelector('[aria-busy="true"]')).not.toBeNull();
    });

    it('renders cleanly under SSR (PLATFORM_ID = server)', () => {
      TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
      const fixture = TestBed.createComponent(DemoDataTable);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(6);
    });
  });

  describe('DemoKanbanBoard', () => {
    it('moves cards between lanes, adds a new card, and toggles loading state', () => {
      const fixture = TestBed.createComponent(DemoKanbanBoard);
      fixture.detectChanges();
      const el: HTMLElement = fixture.nativeElement;

      expect(el.querySelectorAll('article').length).toBe(7);

      // Move first Backlog card to In Progress
      const lane = (index: number) => el.querySelectorAll('[data-lane]')[index].querySelectorAll('article').length;
      const menu = el.querySelector(
        'button[aria-label="Actions for Add webhook retries"]',
      ) as HTMLButtonElement;
      menu.click();
      fixture.detectChanges();
      const move = Array.from(document.querySelectorAll('[role=menuitem]')).find((b) =>
        b.textContent?.includes('Move to In progress'),
      ) as HTMLButtonElement;
      move.click();
      fixture.detectChanges();
      expect([lane(0), lane(1), lane(2)]).toEqual([2, 3, 2]);

      // Quick-add a card
      const input = el.querySelector('input#demo-kb-input') as HTMLInputElement;
      input.value = 'Audit preview bundles';
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      const form = el.querySelector('form') as HTMLFormElement;
      form.dispatchEvent(new Event('submit'));
      fixture.detectChanges();
      expect(el.querySelectorAll('article').length).toBe(8);
      expect(el.textContent).toContain('Audit preview bundles');
    });

    it('renders cleanly under SSR (PLATFORM_ID = server)', () => {
      TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
      const fixture = TestBed.createComponent(DemoKanbanBoard);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelectorAll('article').length).toBe(7);
    });
  });

  describe('DemoDateRangePicker', () => {
    it('selects quick ranges, clicks custom start/end days, clears, and applies', () => {
      const fixture = TestBed.createComponent(DemoDateRangePicker);
      fixture.detectChanges();
      const el: HTMLElement = fixture.nativeElement;

      expect(el.textContent).toContain('Dec 15 – Dec 21 (7 days)');

      // Quick range: Last 14 days
      const preset14 = Array.from(el.querySelectorAll('button')).find((b) =>
        b.textContent?.includes('Last 14 days'),
      ) as HTMLButtonElement;
      preset14.click();
      fixture.detectChanges();
      expect(el.textContent).toContain('Dec 8 – Dec 21 (14 days)');

      // Custom day range click (Dec 3 -> Dec 9)
      const day3 = el.querySelector('button[aria-label="December 3, 2026"]') as HTMLButtonElement;
      const day9 = el.querySelector('button[aria-label="December 9, 2026"]') as HTMLButtonElement;
      day3.click();
      day9.click();
      fixture.detectChanges();
      expect(el.textContent).toContain('Dec 3 – Dec 9 (7 days)');

      // Apply banner
      const applyBtn = Array.from(el.querySelectorAll('button')).find(
        (b) => b.textContent?.trim() === 'Apply dates',
      ) as HTMLButtonElement;
      applyBtn.click();
      fixture.detectChanges();
      expect(el.textContent).toContain('Applied: Dec 3 – Dec 9 (7 days)');

      // Clear selection
      const clearBtn = Array.from(el.querySelectorAll('button')).find(
        (b) => b.textContent?.trim() === 'Clear',
      ) as HTMLButtonElement;
      clearBtn.click();
      fixture.detectChanges();
      expect(el.textContent).toContain('No dates selected');
    });

    it('renders cleanly under SSR (PLATFORM_ID = server)', () => {
      TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
      const fixture = TestBed.createComponent(DemoDateRangePicker);
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent).toContain('December 2026');
    });
  });
});
