import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcDonutChartCard } from '@arc-ng/blocks';

@Component({
  selector: 'app-donut-chart-card-empty-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcDonutChartCard],
  host: { class: 'mx-auto block max-w-xl min-w-0' },
  template: `
    <arc-donut-chart-card
      title="Revenue by plan"
      [slices]="[]"
      emptyTitle="No revenue yet"
      emptyDescription="Values appear once your first invoices settle."
    />
  `,
})
export class DonutChartCardEmptyExample {}
