import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoBillingOverview, type BillingInvoice, type BillingPlanSummary } from '../../demo-billing-overview';

@Component({
  selector: 'app-billing-overview-past-due-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoBillingOverview],
  host: { class: 'mx-auto block max-w-2xl min-w-0' },
  template: `
    <app-demo-billing-overview
      title="Renewal attention needed"
      [plan]="plan"
      [paymentMethod]="card"
      [invoices]="invoices"
    />
  `,
})
export class BillingOverviewPastDueExample {
  protected readonly plan: BillingPlanSummary = {
    name: 'Business',
    price: '$199',
    interval: 'per month',
    status: 'past-due',
    renewsOn: 'Payment retry scheduled for 3 Jan 2027',
    seatsUsed: 28,
    seatsLimit: 30,
  };
  protected readonly card = { brand: 'Mastercard', last4: '8812', expiry: '12/2026', holder: 'Northstar Ops' };
  protected readonly invoices: readonly BillingInvoice[] = [
    { id: 'inv-9', number: 'INV-2026-109', date: '1 Dec 2026', amount: '$199.00', status: 'overdue' },
    { id: 'inv-8', number: 'INV-2026-108', date: '1 Nov 2026', amount: '$199.00', status: 'paid' },
  ];
}
