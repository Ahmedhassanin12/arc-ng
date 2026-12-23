import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcSparkline } from '@arc-ng/ui';

@Component({
  selector: 'app-sparkline-default-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcSparkline],
  host: { class: 'flex w-full justify-center' },
  template: `
    <arc-sparkline class="h-10 w-40" [points]="points" />
  `,
})
export class SparklineDefaultExample {
  protected readonly points = [100, 104, 103, 110, 112, 118, 121, 125, 129];
}
