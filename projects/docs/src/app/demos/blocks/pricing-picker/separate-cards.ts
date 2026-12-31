import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcPricingPicker, type PricingPlan } from '@arc-ng/blocks';

const PLANS: readonly PricingPlan[] = [
  { id: 'starter', name: 'Starter', description: 'For one person trying things out.', monthlyPrice: 0, annualPrice: 0, features: ['1 project', '7 days of history'], footnote: 'No card needed', ctaLabel: 'Start free' },
  { id: 'growth', name: 'Growth', description: 'For a team that ships every week.', monthlyPrice: 24, annualPrice: 19, priceSuffix: '/mo', features: ['10 projects', '1 year of history', 'Email reports'], badge: 'Popular', highlighted: true, footnote: 'Cancel at any time', ctaLabel: 'Choose Growth' },
  { id: 'business', name: 'Business', description: 'For several teams.', monthlyPrice: 79, annualPrice: 64, priceSuffix: '/mo', features: ['Unlimited projects', '3 years of history', 'Single sign-on'], footnote: 'Invoices on request', ctaLabel: 'Choose Business' },
];

@Component({
  selector: 'app-pricing-picker-separate-cards-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcPricingPicker],
  host: { class: 'block min-w-0' },
  template: `
    <arc-pricing-picker title="Plans" appearance="bezel" [plans]="plans" />
  `,
})
export class PricingPickerSeparateCardsExample {
  protected readonly plans = PLANS;
}
