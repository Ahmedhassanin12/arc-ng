import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoBarChartCard } from '../../demo-bar-chart-card';

@Component({
  selector: 'app-bar-chart-card-loading-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoBarChartCard],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-bar-chart-card title="Monthly revenue" [data]="[]" [loading]="true" />
  `,
})
export class BarChartCardLoadingExample {}
