import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmTableImports } from '@arc-ng/ui';

@Component({
  selector: 'app-table-wide-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmTableImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div hlmTableContainer class="max-w-md rounded-lg border border-border bg-card shadow-panel">
      <table hlmTable aria-label="Visits by month">
        <thead hlmTHead>
          <tr hlmTr>
            <th hlmTh>Page</th>
            @for (month of months; track month) {
              <th hlmTh class="text-end">{{ month }}</th>
            }
          </tr>
        </thead>
        <tbody hlmTBody>
          @for (page of pages; track page.name) {
            <tr hlmTr>
              <th hlmTh scope="row">{{ page.name }}</th>
              @for (visits of page.visits; track $index) {
                <td hlmTd class="text-end tabular-nums">{{ visits }}</td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class TableWideExample {
  protected readonly months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  protected readonly pages = [
    { name: 'Pricing', visits: ['1,204', '1,310', '1,288', '1,472', '1,530', '1,618'] },
    { name: 'Documentation', visits: ['3,480', '3,612', '3,905', '4,120', '4,386', '4,502'] },
  ];
}
