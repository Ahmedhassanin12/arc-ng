import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ArcAreaChartCard, type AreaChartSeries } from './area-chart-card';

const days = ['23 Nov', '27 Nov', '1 Dec', '5 Dec', '9 Dec', '13 Dec', '17 Dec', '21 Dec'];
const series: AreaChartSeries[] = [
  { id: 'unpaid', label: 'Unpaid', points: days.map((label, i) => ({ label, value: 100 + i })) },
];

async function render(inputs: Record<string, unknown>) {
  const fixture = TestBed.createComponent(ArcAreaChartCard);
  for (const [name, value] of Object.entries({ series, ...inputs })) fixture.componentRef.setInput(name, value);
  await fixture.whenStable();
  return fixture;
}

it('shows the headline in the format of the values unless it has its own', async () => {
  const visits = await render({ headlineValue: 342900, valueFormat: 'number' });
  const headline = () => visits.nativeElement.querySelector('arc-count-up').textContent;
  expect(headline()).toContain('342,900');
  expect(headline()).not.toContain('$');

  visits.componentRef.setInput('headlineFormat', 'currency');
  await visits.whenStable();
  expect(headline()).toContain('$342,900');
});

it('keeps the labels at their points in a right-to-left page', async () => {
  const fixture = await render({});
  expect(fixture.nativeElement.querySelector('svg').classList).toContain('[direction:ltr]');
});

it('names fewer days when the chart is narrow', async () => {
  const fixture = await render({});
  const chart = fixture.componentInstance as unknown as {
    viewWidth: { set(width: number): void };
    geometry(): { xTicks: { label: string }[] };
  };
  const named = (width: number) => {
    chart.viewWidth.set(width);
    return chart.geometry().xTicks.map((tick) => tick.label);
  };
  expect(named(640)).toEqual(['23 Nov', '1 Dec', '9 Dec', '21 Dec']);
  expect(named(260)).toEqual(['23 Nov', '5 Dec', '21 Dec']);
  expect(named(160)).toEqual(['23 Nov', '21 Dec']);
});

describe('with uneven or missing values', () => {
  const line = (id: string, values: (number | null)[]): AreaChartSeries => ({ id, label: id, points: values.map((value, i) => ({ label: `P${i + 1}`, value })) });
  const at = async (fixture: Awaited<ReturnType<typeof render>>, index: number) => {
    (fixture.componentInstance as unknown as { hoveredIndex: { set(index: number): void } }).hoveredIndex.set(index);
    await fixture.whenStable();
    return fixture.nativeElement.querySelector('[aria-live]').textContent;
  };
  const long = line('Long', [10, 20, 30, 40, 50, 60]);
  const short = line('Short', [5, 6, 7]);

  it.each([
    ['last', [long, short]],
    ['first', [short, long]],
  ])('says "No data" for the missing points when the short series is %s', async (_place, both) => {
    const fixture = await render({ series: both, valueFormat: 'number' });
    const text = await at(fixture, 4);
    expect(text).toContain('P5:');
    expect(text).toContain('Long 50');
    expect(text).toContain('Short No data');
    // The crosshair has a dot only for the series with a value.
    expect(fixture.nativeElement.querySelectorAll('circle[r="4.5"]').length).toBe(1);
  });

  it('breaks the line where a value is missing, and keeps zero as a value', async () => {
    const fixture = await render({ series: [line('A', [0, 10, null, 30, 40])], valueFormat: 'number' });
    const path = fixture.nativeElement.querySelector('path[stroke]').getAttribute('d');
    expect(path.match(/M/g).length).toBe(2);
    expect(await at(fixture, 0)).toContain('A 0');
    expect(await at(fixture, 2)).toContain('A No data');
  });

  it('shows the empty state when no point has a value', async () => {
    const fixture = await render({ series: [line('A', [null, null])] });
    expect(fixture.nativeElement.textContent).toContain('No chart data');
  });
});
