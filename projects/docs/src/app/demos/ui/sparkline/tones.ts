import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcSparkline } from '@arc-ng/ui';

@Component({
  selector: 'app-sparkline-tones-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcSparkline],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid gap-4 text-sm">
      <p class="flex items-center gap-4"><span class="w-24">Signups up</span> <arc-sparkline class="h-8 w-32" tone="success" [points]="up" /></p>
      <p class="flex items-center gap-4"><span class="w-24">Trials down</span> <arc-sparkline class="h-8 w-32" tone="danger" [points]="down" /></p>
    </div>
  `,
})
export class SparklineTonesExample {
  protected readonly up = [20, 24, 22, 29, 31, 36, 40];
  protected readonly down = [40, 37, 38, 30, 28, 24, 21];
}
