import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { ArcRangeHistogram } from './range-histogram';

describe('ArcRangeHistogram', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('renders formatted range readout, active bars, and keyboard slider controls', () => {
    const fixture = TestBed.createComponent(ArcRangeHistogram);
    fixture.componentRef.setInput('label', 'Nightly rate');
    fixture.componentRef.setInput('prefix', '$');
    fixture.componentRef.setInput('bins', [4, 10, 20, 15, 5]);
    fixture.componentRef.setInput('min', 0);
    fixture.componentRef.setInput('max', 500);
    fixture.componentRef.setInput('step', 25);
    fixture.componentRef.setInput('value', [100, 400]);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('$100 to $400');

    const sliders = el.querySelectorAll<HTMLButtonElement>('[role="slider"]');
    expect(sliders.length).toBe(2);

    sliders[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toEqual([125, 400]);

    sliders[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown' }));
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toEqual([125, 275]);

    sliders[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'End' }));
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toEqual([125, 500]);
  });

  it('snaps the nearest thumb when clicking a bar and handles empty bins', () => {
    const fixture = TestBed.createComponent(ArcRangeHistogram);
    fixture.componentRef.setInput('bins', [5, 10, 15, 10, 5]);
    fixture.componentRef.setInput('min', 0);
    fixture.componentRef.setInput('max', 100);
    fixture.componentRef.setInput('step', 10);
    fixture.componentRef.setInput('value', [20, 80]);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const bars = el.querySelectorAll<HTMLButtonElement>('div[aria-hidden="true"] button');
    bars[0].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.value()[0]).toBe(10);

    fixture.componentRef.setInput('bins', []);
    fixture.detectChanges();
    expect(el.textContent).toContain('No distribution data available.');
  });

  const point = (type: string, x: number, pointerType = 'mouse') =>
    Object.assign(new MouseEvent(type, { clientX: x, clientY: 5, bubbles: true, cancelable: true }), { pointerId: 1, pointerType });

  const create = (inputs: Record<string, unknown>) => {
    const fixture = TestBed.createComponent(ArcRangeHistogram);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const sliders = [...el.querySelectorAll<HTMLElement>('[role="slider"]')];
    const track = sliders[0].parentElement!;
    track.getBoundingClientRect = () => ({ left: 0, right: 100, width: 100 }) as DOMRect;
    return { fixture, el, sliders, bars: [...el.querySelectorAll<HTMLElement>('div[aria-hidden="true"] button')] };
  };

  it('frees two handles that are on the same value, in both directions', () => {
    const { fixture, sliders, bars } = create({ bins: [1, 2, 3, 4, 5], value: [100, 100] });
    sliders[1].dispatchEvent(point('pointerdown', 100));
    sliders[1].dispatchEvent(point('pointermove', 60));
    sliders[1].dispatchEvent(point('pointerup', 60));
    expect(fixture.componentInstance.value()).toEqual([60, 100]);

    fixture.componentRef.setInput('value', [50, 50]);
    fixture.detectChanges();
    sliders[1].dispatchEvent(point('pointerdown', 50));
    sliders[1].dispatchEvent(point('pointermove', 80));
    sliders[1].dispatchEvent(point('pointerup', 80));
    expect(fixture.componentInstance.value()).toEqual([50, 80]);

    fixture.componentRef.setInput('value', [50, 50]);
    fixture.detectChanges();
    bars[4].click();
    expect(fixture.componentInstance.value()).toEqual([50, 90]);
  });

  it('keeps decimals clean and draws small numbers in proportion', () => {
    const { fixture, el, sliders, bars } = create({ bins: [0.1, 0.4, 0.2, 0.2], min: 0, max: 1, step: 0.1, value: [0.2, 0.7] });
    expect(bars.map((bar) => bar.style.height)).toEqual(['25%', '100%', '50%', '50%']);
    expect(bars.map((bar) => bar.classList.contains('bg-primary'))).toEqual([false, true, true, false]);

    sliders[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toEqual([0.3, 0.7]);
    expect(el.textContent).toContain('0.3 to 0.7');
  });

  it('writes words and numbers in another language', () => {
    const { el, sliders } = create({
      bins: [1, 2],
      max: 5000,
      value: [1000, 2500],
      label: 'Preis',
      locale: 'de-DE',
      labels: { range: (from: string, to: string) => `${from} bis ${to}`, minimum: (label: string) => `${label} ab` },
    });
    expect(el.textContent).toContain('1.000 bis 2.500');
    expect(sliders.map((slider) => slider.getAttribute('aria-label'))).toEqual(['Preis ab', 'Preis maximum']);
  });
});
