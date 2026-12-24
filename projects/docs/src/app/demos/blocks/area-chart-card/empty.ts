import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoAreaChartCard } from '../../demo-area-chart-card';

@Component({
  selector: 'app-area-chart-card-empty-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoAreaChartCard],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-area-chart-card title="Revenue" [series]="[]" emptyTitle="No payments yet" emptyDescription="The chart starts with your first payment." />
  `,
})
export class AreaChartCardEmptyExample {}
