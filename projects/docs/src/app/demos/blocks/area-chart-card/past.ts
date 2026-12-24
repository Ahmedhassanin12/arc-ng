import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoAreaChartCard, type AreaChartSeries } from '../../demo-area-chart-card';

const WEEKS = ['Nov 24', 'Dec 1', 'Dec 8', 'Dec 15', 'Dec 22'];
const line = (values: readonly number[]) => values.map((value, i) => ({ label: WEEKS[i], value }));

@Component({
  selector: 'app-area-chart-card-past-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoAreaChartCard],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-area-chart-card title="Orders" valueFormat="number" [headlineValue]="4830" [headlineDelta]="0.19" [series]="series" />
  `,
})
export class AreaChartCardPastExample {
  protected readonly series: readonly AreaChartSeries[] = [
    { id: 'this-year', label: '2026', tone: 'chart-1', points: line([810, 905, 960, 1035, 1120]) },
    { id: 'last-year', label: '2025', tone: 'chart-past', points: line([720, 760, 815, 850, 915]) },
  ];
}
