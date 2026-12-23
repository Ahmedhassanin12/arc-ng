import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcMetricDelta } from '@arc-ng/ui';

@Component({
  selector: 'app-metric-delta-beside-figure-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcMetricDelta],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div>
      <p class="text-sm text-muted-foreground">Active users</p>
      <p class="mt-1 text-figure font-semibold tabular-nums">12,930</p>
      <p class="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
        <arc-metric-delta [value]="0.073" />
        than last month
      </p>
    </div>
  `,
})
export class MetricDeltaBesideFigureExample {}
