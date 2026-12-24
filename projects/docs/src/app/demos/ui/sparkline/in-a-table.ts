import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcSparkline } from '@arc-ng/ui';

@Component({
  selector: 'app-sparkline-in-a-table-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcSparkline],
  host: { class: 'flex w-full justify-center' },
  template: `
    <table class="w-full max-w-sm text-sm">
      <tbody>
        @for (row of rows; track row.name) {
          <tr class="border-b border-border last:border-0">
            <th scope="row" class="py-3 text-start font-medium">{{ row.name }}</th>
            <td class="w-28 py-3"><arc-sparkline class="h-6 w-24" [points]="row.points" /></td>
            <td class="py-3 text-end tabular-nums">{{ row.value }}</td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class SparklineInATableExample {
  protected readonly rows = [
    { name: 'Growth', value: '$31,200', points: [22, 24, 25, 27, 28, 31] },
    { name: 'Starter', value: '$9,840', points: [11, 10, 10, 9, 10, 9.8] },
  ];
}
