import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { ArcStatsOverview, type StatItem } from '@arc-ng/blocks';

const FIGURES: Record<'month' | 'quarter', StatItem[]> = {
  month: [
    { id: 'revenue', label: 'Revenue', value: 48210, format: 'currency', delta: 0.126, trend: [30, 34, 33, 38, 36, 41, 44, 43, 48] },
    { id: 'customers', label: 'Paying customers', value: 1284, delta: 0.041, trend: [118, 119, 121, 120, 123, 125, 126, 128] },
    { id: 'churn', label: 'Churn', value: 0.021, format: 'percent', delta: -0.08, lowerIsBetter: true, trend: [2.6, 2.5, 2.5, 2.4, 2.3, 2.2, 2.1] },
  ],
  quarter: [
    { id: 'revenue', label: 'Revenue', value: 131900, format: 'currency', delta: 0.218, trend: [80, 85, 90, 88, 97, 105, 118, 125, 132] },
    { id: 'customers', label: 'Paying customers', value: 1284, delta: 0.112, trend: [104, 108, 111, 115, 119, 124, 128] },
    { id: 'churn', label: 'Churn', value: 0.024, format: 'percent', delta: 0.03, lowerIsBetter: true, trend: [2.2, 2.3, 2.2, 2.4, 2.3, 2.5, 2.4] },
  ],
};

@Component({
  selector: 'app-stats-overview-periods-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcStatsOverview],
  host: { class: 'block min-w-0' },
  template: `
    <arc-stats-overview title="Overview" description="Compared with the period before." [stats]="stats()" [periods]="periods" [(period)]="period" />
  `,
})
export class StatsOverviewPeriodsExample {
  protected readonly periods = [
    { value: 'month' as const, label: 'Month' },
    { value: 'quarter' as const, label: 'Quarter' },
  ];
  protected readonly period = signal<'month' | 'quarter'>('month');
  protected readonly stats = computed(() => FIGURES[this.period()]);
}
