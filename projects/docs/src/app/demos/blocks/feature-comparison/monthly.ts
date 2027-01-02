import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  DemoFeatureComparison,
  type ComparisonBillingCycle,
  type ComparisonFeatureRow,
  type ComparisonPlan,
} from '../../demo-feature-comparison';

@Component({
  selector: 'app-feature-comparison-monthly-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoFeatureComparison],
  host: { class: 'mx-auto block max-w-4xl min-w-0' },
  template: `
    <app-demo-feature-comparison
      title="Monthly plans"
      [plans]="plans"
      [features]="features"
      [(cycle)]="cycle"
      [showBillingToggle]="false"
    />
  `,
})
export class FeatureComparisonMonthlyExample {
  protected readonly cycle = signal<ComparisonBillingCycle>('monthly');
  protected readonly plans: readonly ComparisonPlan[] = [
    { id: 'team', name: 'Team', summary: 'Shared workspaces.', monthlyPrice: 49, annualPrice: 39, ctaLabel: 'Choose Team' },
    { id: 'org', name: 'Org', summary: 'Multi-team controls.', monthlyPrice: 129, annualPrice: 99, highlighted: true, ctaLabel: 'Choose Org' },
  ];
  protected readonly features: readonly ComparisonFeatureRow[] = [
    { id: 'projects', label: 'Projects', group: 'Limits', values: { team: '10', org: 'Unlimited' } },
    { id: 'audit', label: 'Audit log export', group: 'Limits', values: { team: true, org: true } },
  ];
}
