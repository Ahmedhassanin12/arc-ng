import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { ArcAreaChartCard, ArcBarChartCard, type AreaChartSeries, type BarChartDatum } from '@arc-ng/blocks';

function demoSeries(
  labels: readonly string[],
  web: readonly number[],
  mobile: readonly number[],
): readonly AreaChartSeries[] {
  const points = (values: readonly number[]) =>
    values.map((value, i) => ({ label: labels[i], value }));
  return [
    { id: 'web', label: 'Web', tone: 'chart-1', points: points(web) },
    { id: 'mobile', label: 'Mobile', tone: 'chart-2', points: points(mobile) },
  ];
}

const DEMO_SERIES: Readonly<Record<string, readonly AreaChartSeries[]>> = {
  '7d': demoSeries(
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    [1300, 1520, 1480, 1760, 1990, 1640, 1870],
    [480, 560, 610, 640, 820, 900, 860],
  ),
  '30d': demoSeries(
    ['Nov 24', 'Dec 1', 'Dec 8', 'Dec 15', 'Dec 22'],
    [7200, 8100, 8900, 10400, 11800],
    [2600, 3100, 3900, 4300, 5200],
  ),
  '90d': demoSeries(['Oct', 'Nov', 'Dec'], [28400, 33900, 41200], [9800, 12600, 17100]),
};
const DEMO_RANGES = [
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: '90d', label: '90 days' },
];

const DEMO_MONTHS: readonly BarChartDatum[] = [
  { id: 'aug', label: 'Aug', current: 18200, previous: 15900 },
  { id: 'sep', label: 'Sep', current: 21400, previous: 17300 },
  { id: 'oct', label: 'Oct', current: 20100, previous: 19800 },
  { id: 'nov', label: 'Nov', current: 26800, previous: 21200 },
  { id: 'dec', label: 'Dec', current: 31500, previous: 24600 },
];

/** The free `area-chart-card` with sample revenue, as its first preview and the homepage show it. */
@Component({
  selector: 'app-demo-revenue-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcAreaChartCard],
  host: { class: 'block min-w-0' },
  template: `<arc-area-chart-card title="Revenue by device" description="Web and mobile purchases." [height]="208" [series]="series()" [ranges]="ranges" [(range)]="range" />`,
})
export class DemoRevenueChart {
  protected readonly ranges = DEMO_RANGES;
  protected readonly range = signal<string | undefined>('30d');
  protected readonly series = computed(() => DEMO_SERIES[this.range() ?? '30d']);
}

/** The free `bar-chart-card` with sample months. */
@Component({
  selector: 'app-demo-months-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcBarChartCard],
  host: { class: 'block min-w-0' },
  template: `<arc-bar-chart-card title="Monthly revenue" description="This year against last year." currentLabel="2026" previousLabel="2025" [height]="208" [data]="months" />`,
})
export class DemoMonthsChart {
  protected readonly months = DEMO_MONTHS;
}
