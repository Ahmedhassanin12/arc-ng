import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoBillingOverview, type BillingPlanSummary } from '../../demo-billing-overview';

@Component({
  selector: 'app-billing-overview-empty-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoBillingOverview],
  host: { class: 'mx-auto block max-w-2xl min-w-0' },
  template: `
    <app-demo-billing-overview
      [plan]="plan"
      [invoices]="[]"
      emptyLabel="No invoices yet. Receipts appear after your trial ends."
    />
  `,
})
export class BillingOverviewEmptyExample {
  protected readonly plan: BillingPlanSummary = {
    name: 'Starter',
    price: '$0',
    interval: 'free trial',
    status: 'trialing',
    renewsOn: 'Trial ends 14 Jan 2027',
    seatsUsed: 2,
    seatsLimit: 5,
  };
}
