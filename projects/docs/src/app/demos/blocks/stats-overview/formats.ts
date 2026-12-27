import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcStatsOverview, type StatItem } from '@arc-ng/blocks';

const STATS: StatItem[] = [
  { id: 'revenue', label: 'Revenue', value: 48210, format: 'currency', delta: 0.126, trend: [30, 34, 33, 38, 36, 41, 44, 43, 48] },
  { id: 'customers', label: 'Paying customers', value: 1284, delta: 0.041, trend: [118, 119, 121, 120, 123, 125, 126, 128] },
  { id: 'order', label: 'Average order', value: 49.99, format: 'currency', fractionDigits: 2, delta: -0.018, trend: [52, 51.4, 51.8, 50.9, 51.2, 50.4, 49.99] },
  { id: 'churn', label: 'Churn', value: 0.021, format: 'percent', delta: -0.08, lowerIsBetter: true, trend: [2.6, 2.5, 2.5, 2.4, 2.3, 2.2, 2.1] },
];

@Component({
  selector: 'app-stats-overview-formats-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcStatsOverview],
  host: { class: 'block min-w-0' },
  template: `
    <arc-stats-overview title="December" [stats]="stats" />
  `,
})
export class StatsOverviewFormatsExample {
  protected readonly stats = STATS;
}
