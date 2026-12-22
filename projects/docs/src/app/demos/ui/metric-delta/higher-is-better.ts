import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcMetricDelta } from '@arc-ng/ui';

@Component({
  selector: 'app-metric-delta-higher-is-better-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcMetricDelta],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex gap-6 text-sm">
      <arc-metric-delta [value]="0.126" />
      <arc-metric-delta [value]="-0.024" />
    </div>
  `,
})
export class MetricDeltaHigherIsBetterExample {}
