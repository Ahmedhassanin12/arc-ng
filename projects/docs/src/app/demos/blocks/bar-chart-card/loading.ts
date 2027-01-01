import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcBarChartCard } from '@arc-ng/blocks';

@Component({
  selector: 'app-bar-chart-card-loading-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcBarChartCard],
  host: { class: 'block min-w-0' },
  template: `
    <arc-bar-chart-card title="Monthly revenue" [data]="[]" [loading]="true" />
  `,
})
export class BarChartCardLoadingExample {}
