import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcPricingPicker, type PricingPlan } from '@arc-ng/blocks';

const PLANS: readonly PricingPlan[] = [
  { id: 'team', name: 'Team', description: 'Everything for up to 25 people.', monthlyPrice: 49, annualPrice: 49, priceSuffix: '/mo', features: ['25 seats', 'Shared reports', 'Email support'], highlighted: true, ctaLabel: 'Choose Team' },
  { id: 'company', name: 'Company', description: 'For larger organisations.', monthlyPrice: 199, annualPrice: 199, priceSuffix: '/mo', features: ['Unlimited seats', 'Audit log', 'Support within an hour'], ctaLabel: 'Choose Company' },
];

@Component({
  selector: 'app-pricing-picker-two-plans-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcPricingPicker],
  host: { class: 'block min-w-0' },
  template: `
    <arc-pricing-picker title="Plans" [plans]="plans" [showBillingToggle]="false" />
  `,
})
export class PricingPickerTwoPlansExample {
  protected readonly plans = PLANS;
}
