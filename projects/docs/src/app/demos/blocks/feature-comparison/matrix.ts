import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  DemoFeatureComparison,
  type ComparisonBillingCycle,
  type ComparisonFeatureRow,
  type ComparisonPlan,
} from '../../demo-feature-comparison';

@Component({
  selector: 'app-feature-comparison-matrix-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoFeatureComparison],
  host: { class: 'mx-auto block w-full max-w-6xl min-w-0' },
  template: `
    <app-demo-feature-comparison
      title="Pay for releases, not for seats"
      description="Every plan has all the charts. Larger ones keep history longer and add control."
      [plans]="plans"
      [features]="features"
      [(cycle)]="cycle"
      (planSelect)="notice.set($event.plan.name + ', paid ' + ($event.cycle === 'annual' ? 'yearly' : 'monthly') + ', was chosen.')"
    />
    <p class="mt-3 min-h-5 text-center text-sm text-muted-foreground" role="status">{{ notice() }}</p>
  `,
})
export class FeatureComparisonMatrixExample {
  protected readonly cycle = signal<ComparisonBillingCycle>('annual');
  protected readonly notice = signal('');
  protected readonly plans: readonly ComparisonPlan[] = [
    { id: 'starter', name: 'Starter', summary: 'For one product and a small team.', monthlyPrice: 24, annualPrice: 19, ctaLabel: 'Start with Starter' },
    { id: 'growth', name: 'Growth', summary: 'For teams that release every day.', monthlyPrice: 79, annualPrice: 64, badge: 'Most chosen', highlighted: true, ctaLabel: 'Start with Growth' },
    { id: 'enterprise', name: 'Enterprise', summary: 'For many teams with their own rules.', monthlyPrice: 199, annualPrice: 159, ctaLabel: 'Talk to sales' },
  ];
  protected readonly features: readonly ComparisonFeatureRow[] = [
    { id: 'releases', label: 'Releases a month', group: 'Releases', values: { starter: '50', growth: '1,000', enterprise: 'No limit' } },
    { id: 'history', label: 'History', group: 'Releases', detail: 'How far back you can compare', values: { starter: '30 days', growth: '1 year', enterprise: '3 years' } },
    { id: 'rollback', label: 'Roll back', group: 'Releases', values: { starter: true, growth: true, enterprise: true } },
    { id: 'approvals', label: 'Approvals by team', group: 'Control', values: { starter: false, growth: true, enterprise: true } },
    { id: 'sso', label: 'Single sign-on', group: 'Control', values: { starter: false, growth: 'SAML', enterprise: 'SAML and SCIM' } },
    { id: 'support', label: 'Answer from support', group: 'Control', values: { starter: 'By email', growth: 'In a day', enterprise: 'In 2 hours' } },
  ];
}
