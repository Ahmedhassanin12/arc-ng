import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmBadgeImports, HlmTableImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleCheck, lucideTriangleAlert } from '@ng-icons/lucide';

const INVOICES = [
  { id: 'INV-2041', customer: 'Northstar Labs', status: 'Paid', total: '$4,820.00' },
  { id: 'INV-2040', customer: 'Aether Energy', status: 'Past due', total: '$1,280.00' },
  { id: 'INV-2039', customer: 'Paperplane Studio', status: 'Draft', total: '$640.00' },
];

@Component({
  selector: 'app-table-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmBadgeImports, HlmTableImports, NgIcon],
  providers: [provideIcons({ lucideCircleCheck, lucideTriangleAlert })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div hlmTableContainer class="max-w-xl rounded-lg border border-border bg-card shadow-panel">
      <table hlmTable aria-label="Invoices">
        <thead hlmTHead>
          <tr hlmTr>
            <th hlmTh>Invoice</th>
            <th hlmTh>Customer</th>
            <th hlmTh>Status</th>
            <th hlmTh class="text-end">Total</th>
          </tr>
        </thead>
        <tbody hlmTBody>
          @for (invoice of invoices; track invoice.id) {
            <tr hlmTr>
              <th hlmTh scope="row">{{ invoice.id }}</th>
              <td hlmTd class="whitespace-nowrap">{{ invoice.customer }}</td>
              <td hlmTd>
                @switch (invoice.status) {
                  @case ('Paid') {
                    <span hlmBadge variant="success"><ng-icon name="lucideCircleCheck" aria-hidden="true" />Paid</span>
                  }
                  @case ('Past due') {
                    <span hlmBadge variant="warning"><ng-icon name="lucideTriangleAlert" aria-hidden="true" />Past due</span>
                  }
                  @default {
                    <span hlmBadge variant="secondary">{{ invoice.status }}</span>
                  }
                }
              </td>
              <td hlmTd class="text-end tabular-nums">{{ invoice.total }}</td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class TableDemo {
  protected readonly invoices = INVOICES;
}
