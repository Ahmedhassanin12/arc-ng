import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcRangeHistogram } from '@arc-ng/ui';

@Component({
  selector: 'app-range-histogram-latency-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcRangeHistogram],
  host: { class: 'flex w-full justify-center' },
  template: `
    <arc-range-histogram
      class="w-full max-w-md"
      label="Response latency"
      suffix=" ms"
      [bins]="bins"
      [min]="0"
      [max]="1000"
      [step]="50"
      [(value)]="range"
    />
  `,
})
export class RangeHistogramLatencyExample {
  protected readonly bins = [2, 8, 19, 34, 29, 20, 14, 9, 6, 4, 2, 1];
  protected readonly range = signal<readonly [number, number]>([150, 550]);
}
