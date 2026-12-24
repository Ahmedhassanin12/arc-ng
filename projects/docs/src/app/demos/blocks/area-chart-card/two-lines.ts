import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoAreaChartCard, type AreaChartSeries } from '../../demo-area-chart-card';

const WEEKS = ['Nov 24', 'Dec 1', 'Dec 8', 'Dec 15', 'Dec 22'];
const line = (values: readonly number[]) => values.map((value, i) => ({ label: WEEKS[i], value }));

@Component({
  selector: 'app-area-chart-card-two-lines-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoAreaChartCard],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-area-chart-card title="Revenue by device" [headlineValue]="77300" [headlineDelta]="0.126" [series]="series" />
  `,
})
export class AreaChartCardTwoLinesExample {
  protected readonly series: readonly AreaChartSeries[] = [
    { id: 'web', label: 'Web', points: line([7200, 8100, 8900, 10400, 11800]) },
    { id: 'mobile', label: 'Mobile', points: line([2600, 3100, 3900, 4300, 5200]) },
  ];
}
