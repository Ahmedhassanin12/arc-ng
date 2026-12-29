import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { ArcStatsOverview, type StatItem } from './stats-overview';

const SAMPLE_STATS: StatItem[] = [
  {
    id: 'rev',
    label: 'Revenue',
    value: 48210,
    format: 'currency',
    delta: 0.126,
    trend: [30, 34, 38, 44, 48],
  },
  {
    id: 'users',
    label: 'Active users',
    value: 12930,
    delta: 0,
    trend: [100, 100, 100],
  },
  {
    id: 'conv',
    label: 'Conversion',
    value: 0.045,
    format: 'percent',
    delta: -0.012,
    trend: [4.8, 4.6, 4.5],
  },
  {
    id: 'churn',
    label: 'Churn',
    value: 0.018,
    format: 'percent',
    delta: -0.06,
    lowerIsBetter: true,
    trend: [2.2, 2.0, 1.8],
  },
];

describe('ArcStatsOverview', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders figures using ArcCountUp, ArcMetricDelta, and ArcSparkline with lowerIsBetter semantics', () => {
    const fixture = TestBed.createComponent(ArcStatsOverview);
    fixture.componentRef.setInput('title', 'Workspace Overview');
    fixture.componentRef.setInput('description', 'Key revenue and retention metrics.');
    fixture.componentRef.setInput('stats', SAMPLE_STATS);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('h2')?.textContent?.trim()).toBe('Workspace Overview');
    expect(el.querySelectorAll('article').length).toBe(4);

    // Final formatted values exposed via .sr-only in ArcCountUp
    const countUpSr = Array.from(el.querySelectorAll('arc-count-up .sr-only')).map((n) =>
      n.textContent?.trim(),
    );
    expect(countUpSr).toEqual(['$48,210', '12,930', '4.5%', '1.8%']);

    // ArcMetricDelta: positive (success), neutral (muted), negative (danger), lowerIsBetter negative (success)
    const deltas = Array.from(el.querySelectorAll('arc-metric-delta [data-slot="metric-delta"]'));
    expect(deltas.length).toBe(4);
    expect(deltas[0].className).toContain('text-success');
    expect(deltas[0].querySelector('.sr-only')?.textContent?.trim()).toBe('Up');

    expect(deltas[1].className).toContain('text-muted-foreground');
    expect(deltas[1].querySelector('.sr-only')?.textContent?.trim()).toBe('No change');

    expect(deltas[2].className).toContain('text-danger');
    expect(deltas[2].querySelector('.sr-only')?.textContent?.trim()).toBe('Down');

    expect(deltas[3].className).toContain('text-success');
    expect(deltas[3].querySelector('.sr-only')?.textContent?.trim()).toBe('Down');

    // Period switcher hidden when periods is empty
    expect(el.querySelector('arc-segmented')).toBeNull();
  });

  it('supports period switching via click and arrow keys', () => {
    const fixture = TestBed.createComponent(ArcStatsOverview<'7d' | '30d'>);
    fixture.componentRef.setInput('stats', SAMPLE_STATS);
    fixture.componentRef.setInput('periods', [
      { value: '7d', label: '7 days' },
      { value: '30d', label: '30 days' },
    ]);
    fixture.componentRef.setInput('period', '7d');
    fixture.detectChanges();

    const radios = fixture.nativeElement.querySelectorAll(
      'arc-segmented [role="radio"]',
    ) as NodeListOf<HTMLButtonElement>;
    expect(radios.length).toBe(2);
    expect(radios[0].getAttribute('aria-checked')).toBe('true');

    radios[1].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.period()).toBe('30d');
    expect(radios[1].getAttribute('aria-checked')).toBe('true');

    radios[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.period()).toBe('7d');
  });

  it('keeps the period switcher keyboard reachable when no period is set', () => {
    const fixture = TestBed.createComponent(ArcStatsOverview<'7d' | '30d'>);
    fixture.componentRef.setInput('stats', SAMPLE_STATS);
    fixture.componentRef.setInput('periods', [
      { value: '7d', label: '7 days' },
      { value: '30d', label: '30 days' },
    ]);
    fixture.detectChanges();

    const radios = [
      ...fixture.nativeElement.querySelectorAll('[role="radio"]'),
    ] as HTMLButtonElement[];
    expect(radios.map((r) => r.tabIndex)).toEqual([0, -1]);
  });

  it('renders a metric without trend data and marks only the latest point of the others', () => {
    const fixture = TestBed.createComponent(ArcStatsOverview);
    fixture.componentRef.setInput('stats', [
      { id: 'new', label: 'New metric', value: 1, delta: 0.1, trend: [] },
      SAMPLE_STATS[0],
    ]);
    fixture.detectChanges();

    const latest = [...fixture.nativeElement.querySelectorAll('[data-slot="latest"]')] as Element[];
    expect(latest.map((p) => p.getAttribute('d'))).toEqual(['', expect.stringMatching(/^M120,/)]);
    expect(latest[1].getAttribute('stroke')).toBe('var(--primary)');
  });

  it('shows cents, other currencies and the locale of the app', () => {
    const fixture = TestBed.createComponent(ArcStatsOverview);
    const figures = () =>
      [...fixture.nativeElement.querySelectorAll('arc-count-up .sr-only')].map((n) => (n as HTMLElement).textContent!.replace(/\s/g, ' '));
    fixture.componentRef.setInput('stats', [
      { id: 'order', label: 'Average order', value: 49.99, format: 'currency', fractionDigits: 2, delta: 0.0125 },
      { id: 'refund', label: 'Average refund', value: 1249.5, format: 'currency', currency: 'EUR', fractionDigits: 2 },
      { id: 'rating', label: 'Rating', value: 4.6, fractionDigits: 1 },
    ]);
    fixture.detectChanges();
    expect(figures()).toEqual(['$49.99', '€1,249.50', '4.6']);

    fixture.componentRef.setInput('locale', 'de-DE');
    fixture.detectChanges();
    expect(figures()).toEqual(['49,99 $', '1.249,50 €', '4,6']);
    expect(fixture.nativeElement.querySelector('arc-metric-delta').textContent).toMatch(/1,3\s%/);
  });

  it('shows only the figure when there is no change or trend', () => {
    const fixture = TestBed.createComponent(ArcStatsOverview);
    fixture.componentRef.setInput('stats', [{ id: 'seats', label: 'Seats', value: 12 }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('arc-count-up .sr-only').textContent).toBe('12');
    expect(fixture.nativeElement.querySelector('arc-metric-delta, arc-sparkline')).toBeNull();
  });

  it('renders loading skeleton cards when loading is true', () => {
    const fixture = TestBed.createComponent(ArcStatsOverview);
    fixture.componentRef.setInput('stats', SAMPLE_STATS);
    fixture.componentRef.setInput('loading', true);
    fixture.componentRef.setInput('skeletonCards', 4);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const busy = el.querySelector('[aria-busy="true"]');
    expect(busy).not.toBeNull();
    expect(el.querySelectorAll('article').length).toBe(4);
    expect(el.querySelectorAll('hlm-skeleton').length).toBeGreaterThanOrEqual(12);
    expect(el.querySelectorAll('arc-count-up').length).toBe(0);
  });

  it('renders empty state when stats is empty', () => {
    const fixture = TestBed.createComponent(ArcStatsOverview);
    fixture.componentRef.setInput('stats', []);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No metrics yet');
  });

  it('renders cleanly under SSR (PLATFORM_ID = server)', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    });

    const fixture = TestBed.createComponent(ArcStatsOverview);
    fixture.componentRef.setInput('stats', SAMPLE_STATS);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('article').length).toBe(4);
    expect(el.querySelector('arc-count-up .sr-only')?.textContent?.trim()).toBe('$48,210');
  });
});

it('draws bars from zero, and shows how much of a limit is used', async () => {
  const fixture = TestBed.createComponent(ArcStatsOverview);
  fixture.componentRef.setInput('stats', [
    { id: 'orders', label: 'Orders', value: 40, chart: 'bars', trend: [20, 40] },
    { id: 'seats', label: 'Seats', value: 4, limit: 5, note: 'of 5' },
  ]);
  await fixture.whenStable();
  const [orders, seats] = [...(fixture.nativeElement as HTMLElement).querySelectorAll('article')];
  expect([...orders.querySelectorAll<HTMLElement>('[style*=height]')].map((bar) => bar.style.height)).toEqual(['50%', '100%']);
  expect(orders.querySelector('arc-sparkline')).toBeNull();
  // 4 of 5 fills 16 of the 20 parts.
  expect(seats.querySelectorAll('[style*=background-color]')).toHaveLength(16);
  expect(seats.textContent).toContain('of 5');
});

it('draws a featured figure across its own card, with the range of its trend', async () => {
  const fixture = TestBed.createComponent(ArcStatsOverview);
  fixture.componentRef.setInput('appearance', 'cards');
  fixture.componentRef.setInput('stats', [
    { id: 'rev', label: 'Revenue', value: 300, format: 'currency', featured: true, trend: [100, 200, 300] },
  ]);
  await fixture.whenStable();
  const card = (fixture.nativeElement as HTMLElement).querySelector('article')!;
  expect(card.className).toContain('basis-full');
  expect(card.className).toContain('rounded-lg');
  expect([...card.querySelectorAll('dl > div')].map((entry) => entry.textContent!.replace(/\s+/g, ''))).toEqual([
    'highest$300',
    'lowest$100',
    'average$200',
  ]);
});
