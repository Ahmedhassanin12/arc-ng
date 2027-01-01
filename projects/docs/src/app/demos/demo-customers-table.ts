import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcDataTable, type DataTableBulkAction, type DataTableBulkActionEvent, type DataTableColumn, type DataTableFilter } from '@arc-ng/blocks';

interface DemoCustomer {
  readonly id: string;
  readonly company: string;
  readonly email: string;
  readonly status: 'Active' | 'Trial' | 'Past due' | 'Churned';
  readonly plan: 'Starter' | 'Pro' | 'Enterprise';
  readonly mrr: number;
  readonly seats: number;
}

const DEMO_ROWS: readonly DemoCustomer[] = [
  { id: 'r-5', company: 'Cobalt Analytics', email: 'team@cobaltanalytics.ai', status: 'Active', plan: 'Enterprise', mrr: 6200, seats: 95 },
  { id: 'r-1', company: 'Northstar Labs', email: 'billing@northstarlabs.io', status: 'Active', plan: 'Enterprise', mrr: 4800, seats: 64 },
  { id: 'r-2', company: 'Helios Freight', email: 'ops@heliosfreight.com', status: 'Active', plan: 'Pro', mrr: 1290, seats: 22 },
  { id: 'r-4', company: 'Paperplane Studio', email: 'hello@paperplane.design', status: 'Past due', plan: 'Starter', mrr: 290, seats: 5 },
  { id: 'r-3', company: 'Verdant Bio', email: 'finance@verdantbio.co', status: 'Trial', plan: 'Pro', mrr: 0, seats: 8 },
  { id: 'r-6', company: 'Kitefin Pay', email: 'accounts@kitefin.io', status: 'Churned', plan: 'Pro', mrr: 0, seats: 14 },
];
const DEMO_TONES = { Active: 'success', Trial: 'neutral', 'Past due': 'warning', Churned: 'danger' } as const;
const DEMO_COLUMNS: readonly DataTableColumn<DemoCustomer>[] = [
  { id: 'company', label: 'Customer', accessor: (row) => row.company, subtext: (row) => row.email, sortable: true },
  { id: 'status', label: 'Status', accessor: (row) => row.status, kind: 'badge', badgeTone: (row) => DEMO_TONES[row.status] },
  { id: 'plan', label: 'Plan', accessor: (row) => row.plan },
  { id: 'mrr', label: 'MRR', accessor: (row) => row.mrr, kind: 'currency', fractionDigits: 0, sortable: true },
  { id: 'seats', label: 'Seats', accessor: (row) => row.seats, kind: 'number' },
];
const DEMO_FILTERS: readonly DataTableFilter<DemoCustomer>[] = [
  {
    id: 'status',
    label: 'Status',
    accessor: (row) => row.status,
    options: ['Active', 'Trial', 'Past due', 'Churned'].map((value) => ({ value, label: value })),
  },
];
const DEMO_ACTIONS: readonly DataTableBulkAction[] = [{ id: 'remove', label: 'Remove customers', variant: 'destructive' }];

/** The free `data-table` with sample customers, as its first preview and the homepage show it. */
@Component({
  selector: 'app-demo-customers-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcDataTable],
  host: { class: 'block min-w-0' },
  template: `
    <arc-data-table
      title="Customers"
      searchPlaceholder="Search customers"
      [rows]="rows()"
      [columns]="columns"
      [trackBy]="byId"
      [filters]="filters"
      [bulkActions]="actions"
      (bulkAction)="remove($event)"
    />
  `,
})
export class DemoCustomersTable {
  protected readonly rows = signal(DEMO_ROWS);
  protected readonly columns = DEMO_COLUMNS;
  protected readonly filters = DEMO_FILTERS;
  protected readonly actions = DEMO_ACTIONS;
  protected readonly byId = (row: DemoCustomer) => row.id;

  protected remove({ rows }: DataTableBulkActionEvent<DemoCustomer>): void {
    this.rows.update((all) => all.filter((row) => !rows.includes(row)));
  }
}
