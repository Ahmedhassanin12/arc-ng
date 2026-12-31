import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { ArcPagination, HlmTableImports } from '@arc-ng/ui';

@Component({
  selector: 'app-pagination-with-table-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcPagination, HlmTableImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="w-full max-w-xl overflow-hidden rounded-lg border border-border bg-card shadow-panel">
      <div hlmTableContainer>
        <table hlmTable>
          <thead hlmTableHeader>
            <tr hlmTableRow>
              <th hlmTableHead>Invoice</th>
              <th hlmTableHead class="text-end">Amount</th>
            </tr>
          </thead>
          <tbody hlmTableBody>
            @for (invoice of shown(); track invoice.id) {
              <tr hlmTableRow>
                <td hlmTableCell>{{ invoice.id }}</td>
                <td hlmTableCell class="text-end tabular-nums">{{ invoice.amount }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      <arc-pagination class="border-t border-border px-4 py-2" label="Invoices" [totalItems]="invoices.length" [pageSize]="5" [(page)]="page" />
    </div>
  `,
})
export class PaginationWithTableExample {
  protected readonly invoices = Array.from({ length: 60 }, (_, i) => ({ id: `INV-${2060 - i}`, amount: `$${(i * 37) % 400 + 120}.00` }));
  protected readonly page = signal(1);
  protected readonly shown = computed(() => this.invoices.slice((this.page() - 1) * 5, this.page() * 5));
}
