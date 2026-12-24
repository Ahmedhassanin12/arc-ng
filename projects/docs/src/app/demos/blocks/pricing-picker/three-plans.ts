import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcPricingPicker, type BillingCycle, type PricingPlan } from '@arc-ng/blocks';

const PLANS: readonly PricingPlan[] = [
  {
    id: 'starter',
    name: 'Starter',
    description: 'For one person trying things out.',
    monthlyPrice: 0,
    annualPrice: 0,
    ctaLabel: 'Start free',
    featuresTitle: 'Includes',
    features: ['1 project', '1,000 events a month', '7 days of history', 'Help from the community'],
  },
  {
    id: 'growth',
    name: 'Growth',
    description: 'For a team that ships every week.',
    monthlyPrice: 24,
    annualPrice: 19,
    badge: 'Most popular',
    highlighted: true,
    ctaLabel: 'Choose Growth',
    featuresTitle: 'Everything in Starter, plus',
    features: ['10 projects', '100,000 events a month', '1 year of history', 'Email reports', 'Answers within a day'],
  },
  {
    id: 'business',
    name: 'Business',
    description: 'For several teams with stricter access.',
    monthlyPrice: 79,
    annualPrice: 64,
    ctaLabel: 'Choose Business',
    featuresTitle: 'Everything in Growth, plus',
    features: ['Unlimited projects', '1 million events a month', '3 years of history', 'Single sign-on'],
  },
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
