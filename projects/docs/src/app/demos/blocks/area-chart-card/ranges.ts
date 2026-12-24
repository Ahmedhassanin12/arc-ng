import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { DemoAreaChartCard, type AreaChartSeries } from '../../demo-area-chart-card';

@Component({
  selector: 'app-area-chart-card-ranges-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoAreaChartCard],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-area-chart-card title="Revenue" [series]="series()" [ranges]="ranges" [(range)]="range" />
  `,
})
export class AreaChartCardRangesExample {
  protected readonly ranges = [
    { value: 'week' as const, label: 'Week' },
    { value: 'year' as const, label: 'Year' },
  ];
  protected readonly range = signal<'week' | 'year'>('week');
  protected readonly series = computed<readonly AreaChartSeries[]>(() => [
    {
      id: 'revenue',
      label: 'Revenue',
      points:
        this.range() === 'week'
          ? [{ label: 'Mon', value: 1300 }, { label: 'Tue', value: 1520 }, { label: 'Wed', value: 1480 }, { label: 'Thu', value: 1760 }, { label: 'Fri', value: 1990 }]
          : [{ label: 'Q1', value: 61000 }, { label: 'Q2', value: 74200 }, { label: 'Q3', value: 88100 }, { label: 'Q4', value: 103500 }],
    },
  ]);
}
