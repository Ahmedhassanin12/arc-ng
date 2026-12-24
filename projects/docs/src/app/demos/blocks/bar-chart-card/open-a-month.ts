import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoBarChartCard, type BarChartDatum } from '../../demo-bar-chart-card';

const MONTHS: readonly BarChartDatum[] = [
  { id: 'aug', label: 'Aug', current: 18200, previous: 15900 },
  { id: 'sep', label: 'Sep', current: 21400, previous: 17300 },
  { id: 'oct', label: 'Oct', current: 20100, previous: 19800 },
  { id: 'nov', label: 'Nov', current: 26800, previous: 21200 },
  { id: 'dec', label: 'Dec', current: 31500, previous: 24600 },
];

@Component({
  selector: 'app-bar-chart-card-open-a-month-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoBarChartCard],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-bar-chart-card title="Monthly revenue" [data]="months" (barSelect)="chosen.set($event)" />
    <p class="mt-3 text-sm text-muted-foreground" role="status">{{ chosen() ? 'Showing the invoices of ' + chosen()!.label : 'Choose a month to see its invoices.' }}</p>
  `,
})
export class BarChartCardOpenAMonthExample {
  protected readonly months = MONTHS;
  protected readonly chosen = signal<BarChartDatum | null>(null);
}
