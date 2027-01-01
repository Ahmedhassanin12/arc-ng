import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcAreaChartCard } from '@arc-ng/blocks';

@Component({
  selector: 'app-area-chart-card-loading-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcAreaChartCard],
  host: { class: 'block min-w-0' },
  template: `
    <arc-area-chart-card title="Revenue" [series]="[]" [loading]="true" />
  `,
})
export class AreaChartCardLoadingExample {}
