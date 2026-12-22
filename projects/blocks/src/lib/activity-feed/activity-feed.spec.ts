import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { ArcActivityFeed, type ActivityItem } from './activity-feed';

const ITEMS: readonly ActivityItem[] = [
  {
    id: 'a',
    actor: 'Maya Patel',
    actorInitials: 'MP',
    action: 'upgraded',
    target: 'Aether Energy',
    detail: 'Enterprise plan',
    timestamp: '6m ago',
    category: 'billing',
    tone: 'success',
  },
  {
    id: 'b',
    actor: 'Liam Chen',
    actorInitials: 'LC',
    action: 'deployed',
    timestamp: '38m ago',
    category: 'deploys',
  },
];
const CATEGORIES = [
  { value: 'all', label: 'All' },
  { value: 'billing', label: 'Billing' },
  { value: 'security', label: 'Security' },
];

function render(inputs: Record<string, unknown>) {
  const fixture = TestBed.createComponent(ArcActivityFeed);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  fixture.detectChanges();
  return { fixture, el: fixture.nativeElement as HTMLElement };
}

const loadMoreButton = (el: HTMLElement) =>
  el.querySelector<HTMLButtonElement>('[data-slot="card-footer"] button');

describe('ArcActivityFeed', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('renders events with card, avatar and separator primitives', () => {
    const { el } = render({ items: ITEMS, title: 'Audit log', description: 'Latest events' });

    expect(el.querySelector('article[data-slot="card"]')).not.toBeNull();
    expect(el.querySelector('h2[data-slot="card-title"]')?.textContent).toBe('Audit log');
    expect(el.querySelector('[data-slot="card-description"]')?.textContent).toBe('Latest events');
    expect(el.querySelectorAll('ol > li').length).toBe(2);

    const avatars = [...el.querySelectorAll('[data-slot="avatar-fallback"]')];
    expect(avatars.map((a) => a.textContent)).toEqual(['MP', 'LC']);
    expect(el.querySelectorAll('[data-tone]').length).toBe(1);
    expect(el.querySelector('[data-tone="success"]')).not.toBeNull();
    // The rail connects events, so the last one has none.
    expect(el.querySelectorAll('[data-slot="separator"]').length).toBe(1);

    const text = el.querySelector('li button')?.textContent?.replace(/\s+/g, ' ').trim();
    expect(text).toContain('Maya Patel upgraded Aether Energy');
  });

  it('keeps only phrasing content inside event buttons and emits the selected item', () => {
    const { fixture, el } = render({ items: ITEMS });
    const selected: ActivityItem[] = [];
    fixture.componentInstance.itemSelect.subscribe((item) => selected.push(item));

    const buttons = el.querySelectorAll<HTMLButtonElement>('li button');
    expect(buttons[0].querySelector('div, p')).toBeNull();
    buttons[1].click();
    expect(selected).toEqual([ITEMS[1]]);
  });

  it('filters by category and explains an empty category outside the list', () => {
    const { fixture, el } = render({ items: ITEMS, categories: CATEGORIES });
    const radios = el.querySelectorAll<HTMLButtonElement>('[role="radio"]');

    radios[1].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.category()).toBe('billing');
    expect(el.querySelectorAll('li').length).toBe(1);

    radios[2].click();
    fixture.detectChanges();
    expect(el.querySelector('ol')).toBeNull();
    expect(el.textContent).toContain('No events in this category');
  });

  it('shows the custom empty state when there are no items', () => {
    const { el } = render({ items: [], hasMore: true, emptyTitle: 'Quiet day' });
    expect(el.querySelector('ol')).toBeNull();
    expect(el.textContent).toContain('Quiet day');
    expect(loadMoreButton(el)).toBeNull();
  });

  it('shows skeletons without events or load more while loading', () => {
    const { el } = render({ items: ITEMS, loading: true, skeletonItems: 3, hasMore: true });
    expect(el.querySelector('[role="status"]')?.getAttribute('aria-busy')).toBe('true');
    expect(el.querySelectorAll('hlm-skeleton').length).toBe(9);
    expect(el.querySelector('li')).toBeNull();
    expect(loadMoreButton(el)).toBeNull();
  });

  it('emits loadMore, including when the selected category has no loaded events', () => {
    const { fixture, el } = render({ items: ITEMS, hasMore: true, category: 'security' });
    let count = 0;
    fixture.componentInstance.loadMore.subscribe(() => count++);
    loadMoreButton(el)?.click();
    expect(count).toBe(1);
  });

  it('renders cleanly under SSR (PLATFORM_ID = server)', () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    expect(render({ items: ITEMS }).el.querySelectorAll('li').length).toBe(2);
  });
});
