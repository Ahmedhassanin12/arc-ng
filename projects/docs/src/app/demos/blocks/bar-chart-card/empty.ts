import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoBarChartCard } from '../../demo-bar-chart-card';

@Component({
  selector: 'app-bar-chart-card-empty-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoBarChartCard],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-bar-chart-card title="Monthly revenue" [data]="[]" emptyTitle="No full month yet" emptyDescription="The first bar appears on 1 January." />
  `,
})
export class BarChartCardEmptyExample {}
