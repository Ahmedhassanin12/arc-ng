import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcRangeHistogram } from '@arc-ng/ui';

@Component({
  selector: 'app-range-histogram-empty-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcRangeHistogram],
  host: { class: 'flex w-full justify-center' },
  template: `
    <arc-range-histogram class="w-full max-w-md" label="Orders" [bins]="[]" />
  `,
})
export class RangeHistogramEmptyExample {}
