import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoBillingOverview, type BillingInvoice, type BillingPlanSummary } from '../../demo-billing-overview';

@Component({
  selector: 'app-billing-overview-workspace-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoBillingOverview],
  host: { class: 'mx-auto block max-w-2xl min-w-0' },
  template: `
    <app-demo-billing-overview
      description="Active subscription, payment card, and receipts."
      [plan]="plan"
      [paymentMethod]="card"
      [invoices]="invoices"
      (changePlan)="status.set('Opened plan selector.')"
      (updatePayment)="status.set('Opened payment card dialog.')"
      (downloadInvoice)="status.set('Downloading ' + $event.number)"
    />
    @if (status()) {
      <p class="mt-3 text-center text-sm text-muted-foreground" role="status">{{ status() }}</p>
    }
  `,
})
export class BillingOverviewWorkspaceExample {
  protected readonly status = signal('');
  protected readonly plan: BillingPlanSummary = {
    name: 'Growth',
    price: '$79',
    interval: 'per month',
    status: 'active',
    renewsOn: 'Renews 1 Feb 2027',
    seatsUsed: 14,
    seatsLimit: 20,
  };
  protected readonly card = { brand: 'Visa', last4: '4242', expiry: '09/2029', holder: 'Maya Patel' };
  protected readonly invoices: readonly BillingInvoice[] = [
    { id: 'inv-1', number: 'INV-2026-042', date: '1 Dec 2026', amount: '$79.00', status: 'paid' },
    { id: 'inv-2', number: 'INV-2026-041', date: '1 Nov 2026', amount: '$79.00', status: 'paid' },
    { id: 'inv-3', number: 'INV-2026-040', date: '1 Oct 2026', amount: '$59.00', status: 'paid' },
  ];
}
