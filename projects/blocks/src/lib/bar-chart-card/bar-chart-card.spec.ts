import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ArcBarChartCard, type BarChartDatum } from './bar-chart-card';

async function render(values: readonly (readonly [number, number?])[]) {
  const data: BarChartDatum[] = values.map(([current, previous], i) => ({ id: `b${i}`, label: `B${i}`, current, previous }));
  const fixture = TestBed.createComponent(ArcBarChartCard);
  for (const [name, value] of Object.entries({ data, valueFormat: 'number' })) fixture.componentRef.setInput(name, value);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const box = ({ style }: HTMLElement) => ({ top: style.top, bottom: style.bottom, height: Math.round(parseFloat(style.height)) });
  return {
    now: [...el.querySelectorAll<HTMLElement>('button span.absolute.bg-\\(--chart-1\\)')].map(box),
    before: [...el.querySelectorAll<HTMLElement>('button span.absolute.bg-\\(--chart-past\\)')].map(box),
    axis: [...el.querySelectorAll('.border-t > span')].map((tick) => tick.textContent!.trim()),
    names: [...el.querySelectorAll('button[aria-label]')].map((bar) => bar.getAttribute('aria-label')),
  };
}

describe('ArcBarChartCard', () => {
  it('grows bars from the bottom when no value is negative', async () => {
    const chart = await render([[30], [15], [0]]);
    expect(chart.axis).toEqual(['0', '10', '20', '30']);
    expect(chart.now).toEqual([
      { top: '', bottom: '0%', height: 100 },
      { top: '', bottom: '0%', height: 50 },
      { top: '', bottom: '0%', height: 0 },
    ]);
  });

  it('hangs negative bars below a zero line', async () => {
    const chart = await render([[20], [-20]]);
    expect(chart.axis).toEqual(['-30', '-15', '0', '15', '30']);
    expect(chart.now).toEqual([
      { top: '', bottom: '50%', height: 33 },
      { top: '50%', bottom: '', height: 33 },
    ]);
    expect(chart.names[1]).toContain('-20');
  });

  it('shows data that is only negative, and a negative earlier period', async () => {
    const chart = await render([[-10, -30], [-20, -15]]);
    expect(chart.axis).toEqual(['-30', '-20', '-10', '0']);
    expect(chart.now.map((bar) => bar.height)).toEqual([33, 67]);
    expect(chart.before.map((bar) => bar.height)).toEqual([100, 50]);
  });

  it('has a scale when every value is zero', async () => {
    expect((await render([[0], [0]])).axis).toEqual(['0', '1']);
  });

  it('keeps cents for currency values and positions tooltips logically for RTL', async () => {
    const fixture = TestBed.createComponent(ArcBarChartCard);
    fixture.componentRef.setInput('data', [
      { id: 'a', label: 'A', current: 49.99 },
      { id: 'b', label: 'B', current: 50 },
    ]);
    fixture.componentRef.setInput('valueFormat', 'currency');
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const buttons = [...el.querySelectorAll<HTMLButtonElement>('button[aria-label]')];
    expect(buttons[0].getAttribute('aria-label')).toContain('$49.99');
    expect(buttons[1].getAttribute('aria-label')).toContain('$50');
    expect(buttons[1].getAttribute('aria-label')).not.toContain('$50.00');
    expect(el.textContent).toContain('$99.99');

    buttons[0].dispatchEvent(new FocusEvent('focus'));
    await fixture.whenStable();
    const tooltip = el.querySelector<HTMLElement>('.bg-popover')!;
    expect(tooltip.style.insetInlineStart).toBe('50%');
    expect(tooltip.style.left).toBe('');
  });
});
