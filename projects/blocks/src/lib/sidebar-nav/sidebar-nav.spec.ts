import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { ArcSidebarNav, type SidebarNavGroup } from './sidebar-nav';

it('joins the edge of the app when flush, and is a card otherwise', async () => {
  const fixture = TestBed.createComponent(ArcSidebarNav);
  fixture.componentRef.setInput('groups', []);
  await fixture.whenStable();
  const panel: HTMLElement = fixture.nativeElement.querySelector('aside');
  expect(panel.classList).toContain('rounded-lg');

  fixture.componentRef.setInput('flush', true);
  await fixture.whenStable();
  expect(panel.classList).toContain('border-e');
  expect(panel.classList).not.toContain('rounded-lg');
  expect(panel.classList).toContain('w-64');
});

const GROUPS: readonly SidebarNavGroup[] = [
  {
    id: 'main',
    items: [
      { id: 'home', label: 'Home', icon: 'dashboard' },
      { id: 'inbox', label: 'Inbox', icon: 'inbox', badge: 3 },
      { id: 'reports', label: 'Reports', icon: 'analytics', children: [{ id: 'revenue', label: 'Revenue' }] },
    ],
  },
];

async function render(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(ArcSidebarNav);
  for (const [name, value] of Object.entries({ groups: GROUPS, ...inputs })) fixture.componentRef.setInput(name, value);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const items = (within = 'aside') => [...el.querySelectorAll<HTMLButtonElement>(`${within} li button`)];
  return {
    nav: fixture.componentInstance,
    current: () => items().filter((item) => item.hasAttribute('aria-current')).map((item) => item.getAttribute('aria-label') ?? item.textContent!.trim()),
    items,
    async click(item: HTMLButtonElement) {
      item.click();
      await fixture.whenStable();
    },
  };
}

it('names every item of the collapsed rail', async () => {
  const { items } = await render({ collapsed: true });
  expect(items().map((item) => item.getAttribute('aria-label'))).toEqual(['Home', 'Inbox, 3', 'Reports']);
});

it('opens the group of the current page, and marks the group while it is closed', async () => {
  const { items, current, click } = await render({ activeId: 'revenue' });
  expect(current()).toEqual(['Revenue']);
  await click(items()[2]);
  expect(current()).toEqual(['Reports']);
  expect((await render({ activeId: 'revenue', collapsed: true })).current()).toEqual(['Reports']);
});

it('opens a group from the rail, also when it was open before', async () => {
  const { nav, items, click } = await render({ activeId: 'revenue', collapsed: true });
  expect(items()[2].getAttribute('aria-expanded')).toBe('false');
  await click(items()[2]);
  expect(nav.collapsed()).toBe(false);
  expect(items()[2].getAttribute('aria-expanded')).toBe('true');
  expect(items().length).toBe(4);
});

it('keeps the desktop rail collapsed when a group opens in the phone drawer', async () => {
  const { nav, items, click } = await render({ collapsed: true, mobileOpen: true });
  await click(items('[role=dialog]')[2]);
  expect(nav.collapsed()).toBe(true);
  expect(items('[role=dialog]').length).toBe(4);
});
