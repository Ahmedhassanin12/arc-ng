import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcBarChartCard, type BarChartDatum } from '@arc-ng/blocks';

@Component({
  selector: 'app-bar-chart-card-single-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcBarChartCard],
  host: { class: 'block min-w-0' },
  template: `
    <arc-bar-chart-card title="Signups by weekday" valueFormat="number" [data]="days" />
  `,
})
export class BarChartCardSingleExample {
  protected readonly days: readonly BarChartDatum[] = [
    { id: 'mon', label: 'Mon', current: 64 },
    { id: 'tue', label: 'Tue', current: 81 },
    { id: 'wed', label: 'Wed', current: 77 },
    { id: 'thu', label: 'Thu', current: 92 },
    { id: 'fri', label: 'Fri', current: 58 },
    { id: 'sat', label: 'Sat', current: 21 },
    { id: 'sun', label: 'Sun', current: 26 },
  ];
}
