import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoAreaChartCard } from '../../demo-area-chart-card';

@Component({
  selector: 'app-area-chart-card-loading-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoAreaChartCard],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-area-chart-card title="Revenue" [series]="[]" [loading]="true" />
  `,
})
export class AreaChartCardLoadingExample {}
