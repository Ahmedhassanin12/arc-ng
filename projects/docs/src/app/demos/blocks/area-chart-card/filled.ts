import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoAreaChartCard, type AreaChartSeries } from '../../demo-area-chart-card';

const WEEKS = ['Nov 24', 'Dec 1', 'Dec 8', 'Dec 15', 'Dec 22'];
const line = (values: readonly number[]) => values.map((value, i) => ({ label: WEEKS[i], value }));

@Component({
  selector: 'app-area-chart-card-filled-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoAreaChartCard],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-area-chart-card title="Active teams" mode="area" valueFormat="number" [headlineValue]="1284" [headlineDelta]="0.041" [series]="series" />
  `,
})
export class AreaChartCardFilledExample {
  protected readonly series: readonly AreaChartSeries[] = [{ id: 'teams', label: 'Teams', points: line([1168, 1190, 1215, 1246, 1284]) }];
}
