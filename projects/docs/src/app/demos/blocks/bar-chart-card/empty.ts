import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcBarChartCard } from '@arc-ng/blocks';

@Component({
  selector: 'app-bar-chart-card-empty-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcBarChartCard],
  host: { class: 'block min-w-0' },
  template: `
    <arc-bar-chart-card title="Monthly revenue" [data]="[]" emptyTitle="No full month yet" emptyDescription="The first bar appears on 1 January." />
  `,
})
export class BarChartCardEmptyExample {}
