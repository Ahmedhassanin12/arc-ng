import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcMetricDelta } from '@arc-ng/ui';

@Component({
  selector: 'app-metric-delta-lower-is-better-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcMetricDelta],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex gap-6 text-sm">
      <arc-metric-delta [value]="-0.06" [lowerIsBetter]="true" />
      <arc-metric-delta [value]="0.03" [lowerIsBetter]="true" />
    </div>
  `,
})
export class MetricDeltaLowerIsBetterExample {}
