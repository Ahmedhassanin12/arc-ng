import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcMetricDelta } from '@arc-ng/ui';

@Component({
  selector: 'app-metric-delta-no-change-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcMetricDelta],
  host: { class: 'flex w-full justify-center' },
  template: `
    <arc-metric-delta class="text-sm" [value]="0" />
  `,
})
export class MetricDeltaNoChangeExample {}
