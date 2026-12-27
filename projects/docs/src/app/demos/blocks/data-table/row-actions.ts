import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoDataTable, type DataTableColumn, type DataTableRowAction, type DataTableRowActionEvent } from '../../demo-data-table';

interface Invoice {
  readonly id: string;
  readonly customer: string;
  readonly status: 'Paid' | 'Open' | 'Overdue';
  readonly amount: number;
  readonly due: Date;
}

const INVOICES: readonly Invoice[] = [
  { id: 'INV-2044', customer: 'Northstar Labs', status: 'Paid', amount: 4800, due: new Date(2026, 11, 20) },
  { id: 'INV-2043', customer: 'Helios Freight', status: 'Open', amount: 1290, due: new Date(2027, 0, 4) },
  { id: 'INV-2042', customer: 'Cobalt Analytics', status: 'Paid', amount: 6200, due: new Date(2026, 11, 18) },
  { id: 'INV-2041', customer: 'Paperplane Studio', status: 'Overdue', amount: 290, due: new Date(2026, 11, 11) },
  { id: 'INV-2040', customer: 'Juniper Health', status: 'Open', amount: 7500, due: new Date(2027, 0, 8) },
];
const TONES = { Paid: 'success', Open: 'neutral', Overdue: 'danger' } as const;

@Component({
  selector: 'app-data-table-row-actions-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoDataTable],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-data-table title="Invoices" [rows]="invoices" [columns]="columns" [trackBy]="byId" [rowActions]="actions" (rowAction)="last.set($event)" />
    <p class="mt-3 text-sm text-muted-foreground" role="status">{{ last() ? last()!.actionId + ': ' + last()!.row.id : 'Open the menu of a row.' }}</p>
  `,
})
export class DataTableRowActionsExample {
  protected readonly invoices = INVOICES;
  protected readonly byId = (invoice: Invoice) => invoice.id;
  protected readonly columns: readonly DataTableColumn<Invoice>[] = [
    { id: 'id', label: 'Invoice', accessor: (row) => row.id },
    { id: 'customer', label: 'Customer', accessor: (row) => row.customer, sortable: true },
    { id: 'status', label: 'Status', accessor: (row) => row.status, kind: 'badge', badgeTone: (row) => TONES[row.status] },
    { id: 'due', label: 'Due', accessor: (row) => row.due, kind: 'date', sortable: true },
    { id: 'amount', label: 'Amount', accessor: (row) => row.amount, kind: 'currency', fractionDigits: 0, sortable: true },
  ];
  protected readonly actions: readonly DataTableRowAction<Invoice>[] = [
    { id: 'download', label: 'Download PDF' },
    { id: 'remind', label: 'Send a reminder', disabled: (row) => row.status === 'Paid' },
    { id: 'void', label: 'Void invoice', variant: 'destructive' },
  ];
  protected readonly last = signal<DataTableRowActionEvent<Invoice> | null>(null);
}
