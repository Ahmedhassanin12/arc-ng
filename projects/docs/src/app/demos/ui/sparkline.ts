import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcSparkline } from '@arc-ng/ui';

@Component({
  selector: 'app-sparkline-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcSparkline],
  template: `
    <div class="flex items-center gap-6">
      <p class="text-sm">12,930 active users</p>
      <arc-sparkline class="h-10 w-32" [points]="users" />
    </div>
  `,
})
export class SparklineDemo {
  protected readonly users = [100, 104, 103, 110, 112, 118, 121, 125, 129];
}
