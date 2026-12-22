import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcSegmented } from '@arc-ng/ui';

@Component({
  selector: 'app-segmented-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcSegmented],
  template: ` <arc-segmented [options]="periods" [(value)]="period" label="Period" /> `,
})
export class SegmentedDemo {
  protected readonly periods = [
    { value: 'day' as const, label: 'Day' },
    { value: 'week' as const, label: 'Week' },
    { value: 'month' as const, label: 'Month' },
  ];
  protected readonly period = signal<'day' | 'week' | 'month'>('week');
}
