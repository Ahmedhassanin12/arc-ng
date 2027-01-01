import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { HlmButtonImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBan, lucideCheck, lucideClock, lucideOctagonAlert } from '@ng-icons/lucide';

export type BillingInvoiceStatus = 'paid' | 'open' | 'overdue' | 'void';

export interface BillingPlanSummary {
  readonly name: string;
  readonly price: string;
  readonly interval: string;
  readonly status: 'active' | 'trialing' | 'past-due';
  readonly renewsOn: string;
  readonly seatsUsed?: number;
  readonly seatsLimit?: number;
}

export interface BillingPaymentMethod {
  readonly brand: string;
  readonly last4: string;
  readonly expiry: string;
  readonly holder?: string;
}

export interface BillingInvoice {
  readonly id: string;
  readonly number: string;
  readonly date: string;
  readonly amount: string;
  readonly status: BillingInvoiceStatus;
}

const STATES = {
  paid: ['lucideCheck', 'text-success', 'Paid'],
  open: ['lucideClock', 'text-warning', 'Open'],
  overdue: ['lucideOctagonAlert', 'text-danger', 'Overdue'],
  void: ['lucideBan', 'text-muted-foreground', 'Void'],
  active: ['lucideCheck', 'text-success', 'Active'],
  trialing: ['lucideClock', 'text-muted-foreground', 'Trial'],
  'past-due': ['lucideOctagonAlert', 'text-danger', 'Past due'],
} as const;

/** Independently authored demo-only preview for the `billing-overview` docs page. No Pro source is used. */
@Component({
  selector: 'app-demo-billing-overview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, NgIcon],
  providers: [provideIcons({ lucideBan, lucideCheck, lucideClock, lucideOctagonAlert })],
  host: { class: 'block min-w-0' },
  template: `
    <div class="grid gap-5 rounded-lg border border-border bg-card p-5 text-sm shadow-panel">
      <div>
        <h2 class="text-title font-semibold">{{ title() }}</h2>
        <p class="text-muted-foreground">{{ description() }}</p>
      </div>
      <div class="grid divide-y divide-border rounded-lg border border-border sm:grid-cols-2 sm:divide-x sm:divide-y-0">
        @if (plan(); as tier) {
          @let look = states[tier.status];
          <div class="grid content-between gap-4 p-4">
            <div>
              <p class="flex items-center justify-between gap-2">
                <span class="font-semibold">{{ tier.name }}</span>
                <span class="flex items-center gap-1" [class]="look[1]"><ng-icon [name]="look[0]" aria-hidden="true" />{{ look[2] }}</span>
              </p>
              <p class="mt-1">{{ tier.price }} {{ tier.interval }}</p>
              <p class="text-muted-foreground">{{ tier.renewsOn }}</p>
              @if (tier.seatsLimit) {
                <p class="text-muted-foreground tabular-nums">{{ tier.seatsUsed }} of {{ tier.seatsLimit }} seats</p>
              }
            </div>
            <button hlmBtn variant="outline" size="sm" type="button" class="w-fit pointer-coarse:min-h-11" (click)="changePlan.emit()">Change plan</button>
          </div>
        }
        <div class="grid content-between gap-4 p-4">
          @if (paymentMethod(); as method) {
            <div>
              <p class="font-semibold">{{ method.brand }} {{ method.last4 }}</p>
              <p class="text-muted-foreground">{{ method.holder }}</p>
              <p class="text-muted-foreground tabular-nums">Valid until {{ method.expiry }}</p>
            </div>
          } @else {
            <p class="text-muted-foreground">No card yet</p>
          }
          <button hlmBtn variant="outline" size="sm" type="button" class="w-fit pointer-coarse:min-h-11" (click)="updatePayment.emit()">{{ paymentMethod() ? 'Update card' : 'Add a card' }}</button>
        </div>
      </div>
      @if (invoices().length) {
        <table class="w-full">
          <caption class="pb-2 text-start font-semibold">Invoices</caption>
          <tbody>
          @for (bill of invoices(); track bill.id) {
            @let look = states[bill.status];
            <tr class="border-t border-border">
              <th scope="row" class="py-2 text-start font-normal">{{ bill.date }}</th>
              <td class="py-2"><span class="flex items-center gap-1" [class]="look[1]"><ng-icon [name]="look[0]" aria-hidden="true" />{{ look[2] }}</span></td>
              <td class="py-2 text-end tabular-nums">{{ bill.amount }}</td>
              <td class="w-16 py-1 text-end"><button hlmBtn variant="link" size="sm" type="button" class="px-0 underline pointer-coarse:min-h-11" [attr.aria-label]="'PDF of ' + bill.number" (click)="downloadInvoice.emit(bill)">PDF</button></td>
            </tr>
          }
          </tbody>
        </table>
      } @else {
        <p class="border-t border-border pt-5 text-center text-muted-foreground">{{ emptyLabel() }}</p>
      }
    </div>
  `,
})
export class DemoBillingOverview {
  readonly title = input('Billing');
  readonly description = input<string>();
  readonly plan = input<BillingPlanSummary | null>(null);
  readonly paymentMethod = input<BillingPaymentMethod | null>(null);
  readonly invoices = input<readonly BillingInvoice[]>([]);
  readonly emptyLabel = input('Your first invoice will be here.');
  readonly changePlan = output<void>();
  readonly updatePayment = output<void>();
  readonly downloadInvoice = output<BillingInvoice>();

  protected readonly states = STATES;
}
