import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { ArcPricingPicker, type PricingLabels, type PricingPlan } from './pricing-picker';

const PLANS: readonly PricingPlan[] = [
  {
    id: 'free',
    name: 'Starter',
    description: 'For trying out.',
    monthlyPrice: 0,
    annualPrice: 0,
    features: ['Docs', 'Docs'],
    ctaLabel: 'Start free',
  },
  {
    id: 'pro',
    name: 'Pro',
    description: 'For builders.',
    monthlyPrice: 15,
    annualPrice: 9.99,
    badge: 'Popular',
    highlighted: true,
    features: ['Everything'],
    ctaLabel: 'Get Pro',
  },
];

function render(inputs: Record<string, unknown>) {
  const fixture = TestBed.createComponent(ArcPricingPicker);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  fixture.detectChanges();
  return { fixture, el: fixture.nativeElement as HTMLElement };
}

const cards = (el: HTMLElement) => [...el.querySelectorAll<HTMLElement>('article')];
const prices = (el: HTMLElement) =>
  [...el.querySelectorAll('arc-count-up .sr-only')].map((n) => n.textContent);

describe('ArcPricingPicker', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('renders plans with card and badge primitives', () => {
    const { el } = render({ plans: PLANS });
    expect(cards(el).length).toBe(2);
    expect([...el.querySelectorAll('h3')].map((n) => n.textContent)).toEqual(['Starter', 'Pro']);
    expect(cards(el)[0].querySelectorAll('li').length).toBe(2);
    expect(cards(el)[0].querySelector('[data-slot="badge"]')).toBeNull();
    expect(cards(el)[1].querySelector('[data-slot="badge"]')?.textContent?.trim()).toBe('Popular');
    expect(cards(el)[0].textContent).not.toContain('/mo');
    expect(cards(el)[1].textContent).toContain('/mo');
  });

  it('switches prices with the billing cycle, keeps cents, and shows savings only for annual', () => {
    const { fixture, el } = render({ plans: PLANS, annualSavingsLabel: 'Save 33%' });
    expect(prices(el)).toEqual(['$0', '$9.99']);
    expect(el.textContent).toContain('Save 33%');

    el.querySelectorAll<HTMLButtonElement>('[role="radio"]')[0].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.cycle()).toBe('monthly');
    expect(prices(el)).toEqual(['$0', '$15']);
    // Stays, so the billing switch does not move.
    expect(el.textContent).toContain('Save 33%');
  });

  it('raises the recommended plan and shows what it costs without the yearly discount', () => {
    const { fixture, el } = render({ plans: PLANS });
    expect(cards(el)[1].classList.contains('border-primary')).toBe(true);
    expect(cards(el)[0].classList.contains('border-primary')).toBe(false);
    expect(cards(el)[0].querySelector('s')).toBeNull();
    const before = cards(el)[1].querySelector('s')!;
    expect(before.textContent).toBe('$15');
    expect(before.classList.contains('invisible')).toBe(false);

    fixture.componentRef.setInput('cycle', 'monthly');
    fixture.detectChanges();
    // Hidden, not removed, so the price does not move.
    expect(before.classList.contains('invisible')).toBe(true);
  });

  it('selects a plan, emits it with the cycle, and moves the emphasis ring', () => {
    const { fixture, el } = render({ plans: PLANS });
    const emitted: unknown[] = [];
    fixture.componentInstance.planSelect.subscribe((e) => emitted.push(e));
    expect(cards(el)[0].classList.contains('ring-primary')).toBe(false);

    const cta = cards(el)[0].querySelector<HTMLButtonElement>('button')!;
    cta.click();
    fixture.detectChanges();
    expect(emitted).toEqual([{ plan: PLANS[0], cycle: 'annual' }]);
    expect(fixture.componentInstance.selectedPlanId()).toBe('free');
    expect(cta.textContent?.trim()).toBe('Starter selected');
    expect(cards(el)[0].classList.contains('ring-primary')).toBe(true);

    fixture.componentRef.setInput('selectedPlanId', undefined);
    fixture.detectChanges();
    expect(cards(el)[0].classList.contains('ring-primary')).toBe(false);
  });

  it('shows skeletons while loading and an empty state without plans', () => {
    const { fixture, el } = render({ plans: PLANS, loading: true });
    expect(el.querySelector('[role="status"]')?.getAttribute('aria-busy')).toBe('true');
    expect(cards(el).length).toBe(0);

    fixture.componentRef.setInput('loading', false);
    fixture.componentRef.setInput('plans', []);
    fixture.detectChanges();
    expect(el.textContent).toContain('No plans available');
  });

  it('works out the yearly saving from the prices, unless you give a text', () => {
    const plan = (monthlyPrice: number, annualPrice: number) => ({ ...PLANS[1], id: `${monthlyPrice}`, monthlyPrice, annualPrice });
    const note = (inputs: Record<string, unknown>) => /Save[^%]*%[a-z ]*yearly|Two months free/.exec(render(inputs).el.textContent!)?.[0];
    expect(note({ plans: [PLANS[0], plan(10, 8)] })).toBe('Save 20% when billed yearly');
    expect(note({ plans: [plan(24, 19), plan(79, 64)] })).toBe('Save up to 20% when billed yearly');
    expect(note({ plans: [plan(49, 49)] })).toBeUndefined();
    expect(note({ plans: [plan(12, 10)], annualSavingsLabel: 'Two months free' })).toBe('Two months free');
    expect(note({ plans: [plan(10, 8)], annualSavingsLabel: '' })).toBeUndefined();
  });

  it('hides the billing toggle and savings badge when showBillingToggle is false', () => {
    const { el } = render({ plans: PLANS, showBillingToggle: false });
    expect(el.querySelector('arc-segmented')).toBeNull();
    expect(el.textContent).not.toContain('Save');
  });

  it('shows a text in place of a price', () => {
    const custom: PricingPlan = { ...PLANS[1], id: 'custom', monthlyPrice: 0, annualPrice: 0, priceLabel: 'Custom' };
    const { fixture, el } = render({ plans: [PLANS[0], PLANS[1], custom] });
    const card = () => cards(el)[2];
    expect(card().textContent).toContain('Custom');
    expect(card().querySelector('arc-count-up, s')).toBeNull();
    expect(card().textContent).not.toMatch(/\$|\/mo/);
    expect(prices(el)).toEqual(['$0', '$9.99']);

    // Leftover prices stay out of sight and out of the savings note.
    fixture.componentRef.setInput('plans', [{ ...custom, monthlyPrice: 100, annualPrice: 10, priceSuffix: 'per year' }]);
    fixture.detectChanges();
    expect(el.textContent).not.toMatch(/\$|Save/);
    expect(el.textContent).toContain('per year');
  });

  it('shows every text in another language', () => {
    const labels: PricingLabels = {
      billingCycle: 'Abrechnung',
      monthly: 'Monatlich',
      annual: 'Jährlich',
      priceSuffix: 'im Monat',
      save: (percent) => `${percent} % sparen`,
      saveUpTo: (percent) => `Bis zu ${percent} % sparen`,
      insteadOf: (price) => `Statt ${price}`,
      selected: (plan) => `${plan} gewählt`,
      loading: 'Preise werden geladen',
    };
    const plans = [...PLANS, { ...PLANS[1], id: 'team', monthlyPrice: 20, annualPrice: 18 }];
    const inputs = { title: 'Preise', plans, labels, currency: 'EUR', locale: 'de-DE', selectedPlanId: 'pro' };
    const { el } = render(inputs);
    expect(el.querySelector('[role=radiogroup]')!.getAttribute('aria-label')).toBe('Abrechnung');
    expect([...el.querySelectorAll('[role=radio]')].map((radio) => radio.textContent!.trim())).toEqual(['Monatlich', 'Jährlich']);
    for (const text of ['im Monat', 'Bis zu 33 % sparen', 'Pro gewählt']) expect(el.textContent).toContain(text);
    expect(el.querySelector('s')!.getAttribute('aria-label')).toMatch(/^Statt 15\s€$/);
    expect(el.textContent).not.toMatch(/\/mo|Save|selected|Monthly|Annual/);
    expect(render({ ...inputs, plans: [PLANS[1]] }).el.textContent).toContain('33 % sparen');
    expect(render({ ...inputs, loading: true }).el.textContent).toContain('Preise werden geladen');
  });

  it('renders cleanly under SSR (PLATFORM_ID = server)', () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    expect(prices(render({ plans: PLANS }).el)).toEqual(['$0', '$9.99']);
  });

  it('supports bezel and panel appearances and renders plan footnotes', () => {
    const withNote: readonly PricingPlan[] = [
      { ...PLANS[0], footnote: 'Free forever.' },
      { ...PLANS[1], footnote: 'Cancel anytime.' },
    ];
    const { fixture, el } = render({ plans: withNote });
    expect(el.textContent).toContain('Free forever.');
    expect(el.textContent).toContain('Cancel anytime.');
    expect(el.querySelector('.bg-muted.p-1\\.5')).toBeNull();

    fixture.componentRef.setInput('appearance', 'bezel');
    fixture.detectChanges();
    expect(el.querySelector('.bg-muted.p-1\\.5')).toBeTruthy();
  });
});
