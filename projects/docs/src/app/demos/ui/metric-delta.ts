import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcMetricDelta } from '@arc-ng/ui';

@Component({
  selector: 'app-metric-delta-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcMetricDelta],
  template: `
    <dl class="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
      <dt>Revenue</dt>
      <dd><arc-metric-delta [value]="0.126" /></dd>
      <dt>Churn</dt>
      <dd><arc-metric-delta [value]="-0.06" [lowerIsBetter]="true" /></dd>
      <dt>Conversion</dt>
      <dd><arc-metric-delta [value]="-0.024" /></dd>
    </dl>
  `,
})
export class MetricDeltaDemo {}
