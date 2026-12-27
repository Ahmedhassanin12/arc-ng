import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoDataTable, type DataTableColumn } from '../../demo-data-table';

interface Invoice {
  readonly id: string;
  readonly customer: string;
  readonly status: 'Paid' | 'Open' | 'Overdue';
  readonly amount: number;
  readonly due: Date;
}

const TONES = { Paid: 'success', Open: 'neutral', Overdue: 'danger' } as const;

@Component({
  selector: 'app-data-table-empty-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoDataTable],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-data-table title="Invoices" [rows]="[]" [columns]="columns" [trackBy]="byId" emptyTitle="No invoices yet" emptyDescription="We create one each time a subscription renews." />
  `,
})
export class DataTableEmptyExample {
  protected readonly byId = (invoice: Invoice) => invoice.id;
  protected readonly columns: readonly DataTableColumn<Invoice>[] = [
    { id: 'id', label: 'Invoice', accessor: (row) => row.id },
    { id: 'customer', label: 'Customer', accessor: (row) => row.customer, sortable: true },
    { id: 'status', label: 'Status', accessor: (row) => row.status, kind: 'badge', badgeTone: (row) => TONES[row.status] },
    { id: 'due', label: 'Due', accessor: (row) => row.due, kind: 'date', sortable: true },
    { id: 'amount', label: 'Amount', accessor: (row) => row.amount, kind: 'currency', fractionDigits: 0, sortable: true },
  ];
}
