import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcRangeHistogram } from '@arc-ng/ui';

@Component({
  selector: 'app-range-histogram-default-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcRangeHistogram],
  host: { class: 'flex w-full justify-center' },
  template: `
    <arc-range-histogram
      class="w-full max-w-md"
      label="Nightly rate"
      prefix="$"
      [bins]="bins"
      [min]="0"
      [max]="400"
      [step]="20"
      [(value)]="range"
    />
  `,
})
export class RangeHistogramDefaultExample {
  protected readonly bins = [3, 6, 11, 18, 26, 32, 28, 21, 16, 12, 9, 6, 4, 3];
  protected readonly range = signal<readonly [number, number]>([80, 260]);
}
