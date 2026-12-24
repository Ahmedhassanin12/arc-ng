import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoAreaChartCard, type AreaChartSeries } from '../../demo-area-chart-card';

const WEEKS = ['Nov 24', 'Dec 1', 'Dec 8', 'Dec 15', 'Dec 22'];
const line = (values: readonly number[]) => values.map((value, i) => ({ label: WEEKS[i], value }));

@Component({
  selector: 'app-area-chart-card-short-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoAreaChartCard],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-area-chart-card title="Error rate" valueFormat="percent" [height]="120" [headlineValue]="0.004" [series]="series" />
  `,
})
export class AreaChartCardShortExample {
  protected readonly series: readonly AreaChartSeries[] = [{ id: 'errors', label: 'Errors', points: line([0.009, 0.007, 0.0075, 0.005, 0.004]) }];
}
