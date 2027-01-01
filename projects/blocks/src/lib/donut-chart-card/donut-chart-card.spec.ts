import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ArcDonutChartCard, type DonutSlice } from './donut-chart-card';

function render(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(ArcDonutChartCard);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return { fixture, el: fixture.nativeElement as HTMLElement };
}

describe('ArcDonutChartCard', () => {
  const slices: readonly DonutSlice[] = [
    { id: 'enterprise', label: 'Enterprise', value: 60000 },
    { id: 'growth', label: 'Growth', value: 30000 },
    { id: 'starter', label: 'Starter', value: 10000 },
  ];

  const point = (el: Element, type: string, pointerType: string) => el.dispatchEvent(Object.assign(new Event(type), { pointerType }));

  it('highlights the slice of the row under the pointer, and no other after it leaves', () => {
    const { fixture, el } = render({ slices, valueFormat: 'currency' });
    const middle = () => el.querySelector('.place-content-center')!.textContent;
    expect(el.textContent).toContain('60%');
    expect(el.querySelector('button')).toBeNull();

    const growth = el.querySelectorAll('li')[1];
    point(growth, 'pointerenter', 'mouse');
    fixture.detectChanges();
    expect(fixture.componentInstance.activeId()).toBe('growth');
    expect(middle()).toContain('30%');

    point(growth, 'pointerleave', 'mouse');
    fixture.detectChanges();
    expect(fixture.componentInstance.activeId()).toBeNull();
    expect(middle()).toContain('Total');
  });

  it('shows a slice after a tap, and hides it after a second one', () => {
    const { fixture, el } = render({ slices });
    const row = el.querySelectorAll('li')[0];
    const tap = () => ['pointerenter', 'pointerup', 'pointerleave'].forEach((type) => point(row, type, 'touch'));
    tap();
    expect(fixture.componentInstance.activeId()).toBe('enterprise');
    tap();
    expect(fixture.componentInstance.activeId()).toBeNull();
  });

  it('shows hover tooltip with name, percentage, and count of total', () => {
    const { fixture, el } = render({ slices, valueFormat: 'currency' });
    const sliceArcs = el.querySelectorAll('svg circle');
    const firstArc = sliceArcs[1] as SVGCircleElement;

    expect(el.querySelector('.shadow-popover')).toBeNull();

    firstArc.dispatchEvent(new Event('pointerenter'));
    fixture.detectChanges();

    const tip = el.querySelector('.shadow-popover');
    expect(tip).not.toBeNull();
    expect(tip!.textContent).toContain('Enterprise');
    expect(tip!.textContent).toContain('60%');
    expect(tip!.textContent).toContain('$60,000 of $100,000');
    expect(Number(firstArc.getAttribute('stroke-width'))).toBeGreaterThan(4.8);

    firstArc.dispatchEvent(new Event('pointerleave'));
    fixture.detectChanges();
    expect(el.querySelector('.shadow-popover')).toBeNull();
  });

  it('renders loading and empty states', () => {
    const loading = render({ slices: [], loading: true });
    expect(loading.el.querySelector('[aria-busy="true"]')).not.toBeNull();

    const empty = render({ slices: [], emptyTitle: 'No breakdown yet' });
    expect(empty.el.textContent).toContain('No breakdown yet');
  });

  it('ignores a highlighted slice that is gone, closes the ring for one slice, and never says 0%', () => {
    const gone = render({ slices, activeId: 'old' });
    expect(gone.el.querySelectorAll('circle')[1].getAttribute('opacity')).toBe('1');
    const one = render({ slices: [slices[0]] });
    expect(one.el.querySelectorAll('circle')[1].getAttribute('stroke-dasharray')).toBe('100 0');
    const tiny = render({ slices: [...slices, { id: 'tiny', label: 'Tiny', value: 100 }] });
    expect(tiny.el.textContent).toContain('<1%');
  });
});
