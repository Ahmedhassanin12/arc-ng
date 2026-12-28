import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcPricingPicker, type PricingPlan } from '@arc-ng/blocks';

const PLANS: readonly PricingPlan[] = [
  { id: 'team', name: 'Team', description: 'Everything for up to 25 people.', monthlyPrice: 49, annualPrice: 39, features: ['25 seats', 'Shared reports', 'Email support'], highlighted: true, ctaLabel: 'Choose Team' },
  { id: 'company', name: 'Company', description: 'For larger organisations.', monthlyPrice: 0, annualPrice: 0, priceLabel: 'Custom', features: ['Unlimited seats', 'Audit log', 'Support within an hour'], ctaLabel: 'Contact sales' },
];

@Component({
  selector: 'app-pricing-picker-custom-price-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcPricingPicker],
  host: { class: 'block min-w-0' },
  template: `
    <arc-pricing-picker title="Plans" [plans]="plans" />
  `,
})
export class PricingPickerCustomPriceExample {
  protected readonly plans = PLANS;
}
