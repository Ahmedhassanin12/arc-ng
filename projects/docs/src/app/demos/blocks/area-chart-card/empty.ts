import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcAreaChartCard } from '@arc-ng/blocks';

@Component({
  selector: 'app-area-chart-card-empty-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcAreaChartCard],
  host: { class: 'block min-w-0' },
  template: `
    <arc-area-chart-card title="Revenue" [series]="[]" emptyTitle="No payments yet" emptyDescription="The chart starts with your first payment." />
  `,
})
export class AreaChartCardEmptyExample {}
