import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcDonutChartCard, type DonutSlice } from '@arc-ng/blocks';

@Component({
  selector: 'app-donut-chart-card-revenue-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcDonutChartCard],
  host: { class: 'mx-auto block max-w-xl min-w-0' },
  template: `
    <arc-donut-chart-card
      title="Revenue by plan"
      description="Monthly recurring revenue breakdown."
      valueFormat="currency"
      [delta]="0.126"
      [slices]="slices"
    />
  `,
})
export class DonutChartCardRevenueExample {
  protected readonly slices: readonly DonutSlice[] = [
    { id: 'enterprise', label: 'Enterprise', value: 48200, note: '18 workspaces' },
    { id: 'growth', label: 'Growth', value: 26400, note: '132 workspaces' },
    { id: 'starter', label: 'Starter', value: 11800, note: '295 workspaces' },
    { id: 'addons', label: 'AI add-on', value: 7600, note: '64 workspaces' },
  ];
}
