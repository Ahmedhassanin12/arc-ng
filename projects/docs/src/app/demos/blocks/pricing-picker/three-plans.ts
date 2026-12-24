import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcPricingPicker, type BillingCycle, type PricingPlan } from '@arc-ng/blocks';

const PLANS: readonly PricingPlan[] = [
  { id: 'starter', name: 'Starter', description: 'For one person trying things out.', monthlyPrice: 0, annualPrice: 0, features: ['1 project', '7 days of history'], ctaLabel: 'Start free' },
  { id: 'growth', name: 'Growth', description: 'For a team that ships every week.', monthlyPrice: 24, annualPrice: 19, priceSuffix: '/mo', features: ['10 projects', '1 year of history', 'Email reports'], badge: 'Popular', highlighted: true, ctaLabel: 'Choose Growth' },
  { id: 'business', name: 'Business', description: 'For several teams.', monthlyPrice: 79, annualPrice: 64, priceSuffix: '/mo', features: ['Unlimited projects', '3 years of history', 'Single sign-on'], ctaLabel: 'Choose Business' },
];

@Component({
  selector: 'app-pricing-picker-three-plans-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcPricingPicker],
  host: { class: 'block min-w-0' },
  template: `
    <arc-pricing-picker title="Choose a plan" description="Change or cancel at any time." annualSavingsLabel="Save 20%" [plans]="plans" [(cycle)]="cycle" />
  `,
})
export class PricingPickerThreePlansExample {
  protected readonly plans = PLANS;
  protected readonly cycle = signal<BillingCycle>('annual');
}
