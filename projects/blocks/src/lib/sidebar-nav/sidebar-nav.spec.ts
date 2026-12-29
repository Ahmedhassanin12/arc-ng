import { Directionality } from '@angular/cdk/bidi';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router, provideRouter } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { BrnTooltip } from '@spartan-ng/brain/tooltip';
import { of } from 'rxjs';
import { beforeEach, expect, it, vi } from 'vitest';
import { ArcSidebarNav, type SidebarNavGroup, type SidebarNavItem } from './sidebar-nav';

/** The width of the window, as the drawer sees it. */
const screen = Object.assign(new EventTarget(), { matches: false });
beforeEach(() => {
  screen.matches = false;
  window.matchMedia = () => screen as unknown as MediaQueryList;
});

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
  const items = (within = 'aside') => [...(within === 'aside' ? el : document).querySelectorAll<HTMLButtonElement>(`${within} li button`)];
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

const ROCKET = '<svg data-icon="rocket"></svg>';
const LINKS: readonly SidebarNavGroup[] = [
  {
    id: 'main',
    items: [
      { id: 'home', label: 'Home', icon: 'dashboard', link: '/' },
      { id: 'projects', label: 'Projects', icon: 'lucideRocket', link: '/projects' },
      { id: 'archive', label: 'Archive', icon: 'lucideMissing', link: ['/projects', 'archive'] },
      { id: 'reports', label: 'Reports', children: [{ id: 'revenue', label: 'Revenue', link: '/reports/revenue' }] },
      { id: 'help', label: 'Help', href: 'https://example.com/help' },
      { id: 'secret', label: 'Secret', link: '/secret', disabled: true },
      { id: 'feedback', label: 'Give feedback' },
    ],
  },
];

@Component({
  imports: [ArcSidebarNav],
  providers: [provideIcons({ lucideRocket: ROCKET })],
  template: `
    <arc-sidebar-nav
      footerTitle="Maya Patel"
      [groups]="groups"
      [(activeId)]="activeId"
      [(collapsed)]="collapsed"
      [(mobileOpen)]="mobileOpen"
      (itemSelect)="selected($event)"
    >
      @if (account()) {
        <ng-template #footer let-collapsed="collapsed">
          <button id="account" type="button">{{ collapsed ? 'MP' : 'Account of Maya' }}</button>
        </ng-template>
      }
    </arc-sidebar-nav>
  `,
})
class RoutedApp {
  readonly groups = LINKS;
  readonly activeId = signal<string | undefined>(undefined);
  readonly collapsed = signal(false);
  readonly mobileOpen = signal(false);
  readonly account = signal(false);
  readonly selected = vi.fn<(item: SidebarNavItem) => void>();
}

async function renderRouted(url = '/') {
  @Component({ template: '' })
  class Page {}
  TestBed.configureTestingModule({
    providers: [
      provideRouter([
        { path: 'secret', component: Page, canActivate: [() => false] },
        { path: '**', component: Page },
      ]),
    ],
  });
  const router = TestBed.inject(Router);
  await router.navigateByUrl(url);
  const fixture = TestBed.createComponent(RoutedApp);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const row = (label: string, within = 'aside') =>
    [...(within === 'aside' ? el : document).querySelectorAll<HTMLElement>(`${within} li a, ${within} li button`)].find((item) => item.textContent!.trim() === label)!;
  return {
    app: fixture.componentInstance,
    el,
    router,
    row,
    settle: () => fixture.whenStable(),
    current: () => [...el.querySelectorAll('aside [aria-current=page]')].map((item) => item.textContent!.trim()),
    async click(item: HTMLElement, init: MouseEventInit = {}) {
      const event = new MouseEvent('click', { bubbles: true, cancelable: true, ...init });
      // What the page itself did with the click. Nothing may leave the test page.
      let handled = false;
      const stop = (e: Event) => {
        handled = e.defaultPrevented;
        e.preventDefault();
      };
      document.addEventListener('click', stop, { once: true });
      document.body.append(el);
      item.dispatchEvent(event);
      document.removeEventListener('click', stop);
      await fixture.whenStable();
      return handled;
    },
  };
}

it('gives items with an address a real link, and keeps the others buttons', async () => {
  const { row } = await renderRouted('/reports/revenue');
  const address = (label: string) => `${row(label).tagName} ${row(label).getAttribute('href')}`;
  expect(address('Projects')).toBe('A /projects');
  expect(address('Archive')).toBe('A /projects/archive');
  expect(address('Revenue')).toBe('A /reports/revenue');
  expect(address('Help')).toBe('A https://example.com/help');
  for (const label of ['Reports', 'Secret', 'Give feedback']) expect(address(label)).toBe('BUTTON null');
  expect((row('Secret') as HTMLButtonElement).disabled).toBe(true);
});

it('selects the item of the open page, also after going back', async () => {
  const { app, current, click, row, router, settle } = await renderRouted('/projects/42?tab=files#top');
  expect(current()).toEqual(['Projects']);
  expect(app.activeId()).toBe('projects');

  expect(await click(row('Archive'))).toBe(true);
  expect(router.url).toBe('/projects/archive');
  expect(current()).toEqual(['Archive']);
  expect(app.selected).toHaveBeenCalledTimes(1);

  await router.navigateByUrl('/projects');
  await settle();
  expect(current()).toEqual(['Projects']);

  // Home is only the start page, not every page. A page without an item selects nothing.
  await router.navigateByUrl('/projects-old');
  await settle();
  expect(current()).toEqual([]);
  await router.navigateByUrl('/');
  await settle();
  expect(current()).toEqual(['Home']);
});

it('leaves a click for a new tab to the browser', async () => {
  const { app, click, row, router, settle } = await renderRouted('/');
  app.mobileOpen.set(true);
  await settle();
  for (const key of ['ctrlKey', 'metaKey', 'shiftKey']) {
    expect(await click(row('Projects', '[role=dialog]'), { [key]: true })).toBe(false);
    expect(await click(row('Help', '[role=dialog]'), { [key]: true })).toBe(false);
  }
  expect(router.url).toBe('/');
  expect(app.activeId()).toBe('home');
  expect(app.mobileOpen()).toBe(true);
  expect(app.selected).not.toHaveBeenCalled();
});

it('closes the phone drawer when a link is opened', async () => {
  const { app, click, row, settle } = await renderRouted('/');
  app.mobileOpen.set(true);
  await settle();
  await click(row('Projects', '[role=dialog]'));
  expect(app.mobileOpen()).toBe(false);
  expect(app.activeId()).toBe('projects');
});

it('does not select a page that refuses to open', async () => {
  const { app, router, settle } = await renderRouted('/');
  await router.navigateByUrl('/secret');
  await settle();
  expect(app.activeId()).toBe('home');
});

it('selects the open page again after an item without a page', async () => {
  const { app, click, row } = await renderRouted('/projects');
  await click(row('Give feedback'));
  expect(app.activeId()).toBe('feedback');
  await click(row('Projects'));
  expect(app.activeId()).toBe('projects');
});

it('shows icons of the app, and a circle for names nobody provides', async () => {
  const { row } = await renderRouted('/');
  expect(row('Projects').querySelector('ng-icon')!.innerHTML).toContain('data-icon="rocket"');
  expect(row('Archive').querySelector('ng-icon')!.innerHTML).toContain('<circle');
});

it('shows the footer of the app in place of the name', async () => {
  const { app, el, settle } = await renderRouted('/');
  expect(el.textContent).toContain('Maya Patel');
  app.account.set(true);
  await settle();
  expect(el.textContent).not.toContain('Maya Patel');
  expect(el.querySelector('#account')!.textContent).toBe('Account of Maya');
  app.collapsed.set(true);
  await settle();
  expect(el.querySelector('#account')!.textContent).toBe('MP');
});

it('works without a router when no item has a link', async () => {
  const { items, click, nav } = await render();
  await click(items()[1]);
  expect(nav.activeId()).toBe('inbox');
});

it('closes the drawer when the window becomes wide enough for the rail', async () => {
  const { app, settle } = await renderRouted('/');
  const drawer = () => document.querySelector<HTMLElement>('[role=dialog]');
  app.mobileOpen.set(true);
  await settle();
  expect(drawer()!.getAttribute('aria-label')).toBe('Arc-NG navigation');
  screen.matches = true;
  screen.dispatchEvent(new Event('change'));
  await settle();
  await vi.waitFor(() => expect(drawer()).toBeNull());
  expect(app.mobileOpen()).toBe(false);
});

it('mirrors collapsed group chevrons and flips rail tooltips in right-to-left', async () => {
  TestBed.configureTestingModule({
    providers: [{ provide: Directionality, useValue: { value: 'rtl', change: of('rtl'), valueSignal: signal<'ltr' | 'rtl'>('rtl') } }],
  });
  const fixture = TestBed.createComponent(ArcSidebarNav);
  fixture.componentRef.setInput('groups', GROUPS);
  await fixture.whenStable();
  const chevron = fixture.nativeElement.querySelector('ng-icon[name="lucideChevronRight"]') as HTMLElement;
  expect(chevron.classList.contains('rtl:rotate-180')).toBe(true);
  expect(chevron.classList.contains('rotate-90')).toBe(false);

  fixture.componentRef.setInput('collapsed', true);
  await fixture.whenStable();
  const expand = fixture.debugElement.query(By.css('button[aria-label="Expand sidebar"]'));
  expect(expand.injector.get(BrnTooltip).position()).toBe('left');
});

it('filters the items by their label, and says when nothing matches', async () => {
  const fixture = TestBed.createComponent(ArcSidebarNav);
  fixture.componentRef.setInput('groups', GROUPS);
  fixture.componentRef.setInput('searchable', true);
  await fixture.whenStable();
  const panel: HTMLElement = fixture.nativeElement.querySelector('aside');
  const field = panel.querySelector('input')!;
  const type = async (word: string) => {
    field.value = word;
    field.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    return [...panel.querySelectorAll('nav li')].map((item) => item.textContent!.trim());
  };

  // A match below a parent keeps the parent, opened.
  expect((await type('reve')).some((text) => text.includes('Revenue'))).toBe(true);
  expect(panel.querySelector('nav')!.textContent).not.toContain('Home');
  await type('zzz');
  expect(panel.querySelector('nav')!.textContent).toContain('Nothing matches');
});
