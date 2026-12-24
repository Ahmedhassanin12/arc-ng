import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoUsageMeter, type UsageSegment } from '../../demo-usage-meter';

@Component({
  selector: 'app-usage-meter-details-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoUsageMeter],
  host: { class: 'mx-auto block max-w-md min-w-0' },
  template: `
    <app-demo-usage-meter title="December usage" description="Resets on 1 January." unit="calls" [segments]="parts" [limit]="50000" [details]="details" />
  `,
})
export class UsageMeterDetailsExample {
  protected readonly parts: readonly UsageSegment[] = [
    { id: 'search', label: 'Search', value: 21_400 },
    { id: 'export', label: 'Exports', value: 6_300 },
  ];
  protected readonly details = [
    { label: 'Cost so far', value: '$41.20' },
    { label: 'Expected this month', value: '$58.00' },
  ];
}
