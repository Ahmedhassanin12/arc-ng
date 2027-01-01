import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ArcDataTable, type DataTableColumn } from './data-table';

interface Row {
  readonly id: string;
  readonly name: string;
  readonly price: number;
  readonly rate: number;
  readonly day: string | Date;
}

const ROWS: readonly Row[] = Array.from({ length: 10 }, (_, i) => ({
  id: `r${i}`,
  name: `N${i}`,
  price: i === 3 ? 1290 : 49.99 + i * 100,
  rate: 4.5 + i,
  day: `2026-06-${String(i + 1).padStart(2, '0')}`,
}));
const COLUMNS: readonly DataTableColumn<Row>[] = [
  { id: 'name', label: 'Name', accessor: (row) => row.name },
  { id: 'price', label: 'Price', accessor: (row) => row.price, kind: 'currency' },
  { id: 'rate', label: 'Rate', accessor: (row) => row.rate, kind: 'number' },
  { id: 'day', label: 'Day', accessor: (row) => row.day, kind: 'date' },
];

async function render(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent<ArcDataTable<Row>>(ArcDataTable);
  const all = { rows: ROWS, columns: COLUMNS, trackBy: (row: Row) => row.id, ...inputs };
  for (const [name, value] of Object.entries(all)) fixture.componentRef.setInput(name, value);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const rows = () => [...el.querySelectorAll<HTMLElement>('tbody tr:not([aria-hidden])')];
  return {
    fixture,
    el,
    rows,
    cells: (row: number) => [...rows()[row].querySelectorAll('td')].map((cell) => cell.textContent!.trim()),
    set: async (name: string, value: unknown) => {
      fixture.componentRef.setInput(name, value);
      await fixture.whenStable();
    },
    find: async (text: string) => {
      fixture.componentRef.setInput('search', text);
      await fixture.whenStable();
      return rows().map((row) => row.textContent!.match(/N\d/)?.[0]);
    },
  };
}

describe('ArcDataTable', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('keeps the decimals of money and numbers, and takes your own', async () => {
    const table = await render();
    expect(table.cells(0).slice(1, 3)).toEqual(['$49.99', '4.5']);
    await table.set('columns', [
      { ...COLUMNS[1], fractionDigits: 0 },
      { ...COLUMNS[1], id: 'yen', currency: 'JPY' },
      { ...COLUMNS[2], fractionDigits: 2 },
    ]);
    expect(table.cells(0)).toEqual(['$50', '¥50', '4.50']);
  });

  it('names the checkbox of each row', async () => {
    const table = await render({ selectable: true });
    expect(table.rows()[0].querySelector('[role=checkbox]')!.getAttribute('aria-label')).toBe('Select N0');
  });

  it('runs bulk actions only on rows that the search shows, and counts the others', async () => {
    const table = await render({ bulkActions: [{ id: 'delete', label: 'Delete' }], selectedIds: ['r0', 'r1', 'r7'], search: 'N7' });
    const sent: string[][] = [];
    table.fixture.componentInstance.bulkAction.subscribe(({ rows }) => sent.push(rows.map((row) => row.name)));
    const bar = () => table.el.querySelector('[aria-label="Bulk actions"]')!;
    const press = () => [...bar().querySelectorAll('button')].find((button) => button.textContent!.trim() === 'Delete')!;
    expect(bar().textContent).toMatch(/1 selected\s+\(2 more hidden/);
    press().click();
    expect(sent).toEqual([['N7']]);

    await table.set('search', 'N5');
    expect(bar().textContent).toMatch(/0 selected\s+\(3 more hidden/);
    expect(press().disabled).toBe(true);

    await table.set('search', '');
    press().click();
    expect(sent[1]).toEqual(['N0', 'N1', 'N7']);
  });

  it.each(['America/New_York', 'UTC', 'Asia/Tokyo'])('shows a date without a time as that day in %s', async (zone) => {
    vi.stubEnv('TZ', zone);
    expect(new Intl.DateTimeFormat().resolvedOptions().timeZone).toBe(zone);
    const table = await render({ rows: [{ ...ROWS[0], day: '2026-12-28' }] });
    expect(table.cells(0)[3]).toBe('Dec 28, 2026');
  });

  it('searches the text on screen', async () => {
    const table = await render();
    expect(await table.find('$49.99')).toEqual(['N0']);
    expect(await table.find('$1,290')).toEqual(['N3']);
    expect(await table.find('1290')).toEqual(['N3']);
    expect(await table.find('Jun 10')).toEqual(['N9']);
    expect(await table.find('GMT')).toEqual([undefined]);
  });

  it('does not search hidden columns', async () => {
    const table = await render({ columns: [COLUMNS[0], { ...COLUMNS[1], hiddenByDefault: true }] });
    expect(await table.find('49.99')).toEqual([undefined]);
  });

  it('opens a row with the keyboard, once, and only when rows are clickable', async () => {
    const table = await render({ clickableRows: true, selectable: true });
    const opened: string[] = [];
    table.fixture.componentInstance.rowClick.subscribe((row) => opened.push(row.name));
    const button = [...table.rows()[2].querySelectorAll('button')].find((item) => item.textContent!.trim() === 'N2')!;
    button.click();
    table.rows()[4].click();
    table.rows()[5].querySelector<HTMLElement>('[role=checkbox]')!.click();
    expect(opened).toEqual(['N2', 'N4']);

    await table.set('clickableRows', false);
    table.rows()[2].click();
    expect(opened.length).toBe(2);
    expect([...table.rows()[2].querySelectorAll('button')].some((item) => item.textContent!.trim() === 'N2')).toBe(false);
  });

  it('turns the page arrows around from right to left', async () => {
    const { el } = await render();
    for (const name of ['Previous page', 'Next page']) expect(el.querySelector(`[aria-label="${name}"] ng-icon`)!.className).toContain('rtl:rotate-180');
  });

  it('highlights selected rows with accent and removes filler space while searching', async () => {
    const table = await render({ selectable: true, selectedIds: ['r0'], pageSize: 10 });
    expect(table.rows()[0].classList.contains('bg-accent')).toBe(true);
    expect(table.el.querySelector('tbody tr[aria-hidden="true"]')).toBeNull();

    await table.set('page', 2);
    await table.set('pageSize', 6);
    expect(table.el.querySelector('tbody tr[aria-hidden="true"]')).not.toBeNull();

    await table.find('N7');
    expect(table.el.querySelector('tbody tr[aria-hidden="true"]')).toBeNull();
  });

  it('sorts date strings chronologically and survives empty columns', async () => {
    const rows: Row[] = [
      { ...ROWS[0], id: 'd1', name: 'Ten', day: '2026-12-10' },
      { ...ROWS[0], id: 'd2', name: 'Two', day: '2026-12-02' },
    ];
    const table = await render({ rows, sort: { column: 'day', direction: 'asc' } });
    expect(table.rows().map((row) => row.textContent!.trim())).toEqual([
      expect.stringContaining('Two'),
      expect.stringContaining('Ten'),
    ]);

    await table.set('columns', []);
    await table.set('selectable', true);
    expect(table.rows().length).toBe(2);
  });
});
