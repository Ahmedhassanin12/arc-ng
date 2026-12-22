import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import {
  ArcActivityFeed,
  ArcAuthScreens,
  ArcEmptyState,
  ArcPricingPicker,
  ArcSidebarNav,
  ArcStatsOverview,
  type ActivityItem,
  type AuthMode,
  type BillingCycle,
  type PricingPlan,
  type SidebarNavGroup,
  type StatItem,
} from '@arc-ng/blocks';
import { DemoAreaChartCard } from './demos/demo-area-chart-card';
import { DemoBarChartCard } from './demos/demo-bar-chart-card';
import { DemoDataTable } from './demos/demo-data-table';
import { DemoDateRangePicker } from './demos/demo-date-range-picker';
import { DemoFileUpload } from './demos/demo-file-upload';
import { DemoKanbanBoard } from './demos/demo-kanban-board';
import { DemoMultiStepForm } from './demos/demo-multi-step-form';
import { DemoSettingsSections } from './demos/demo-settings-sections';
import { DemoTeamMembers } from './demos/demo-team-members';
import { DemoTopBar } from './demos/demo-top-bar';

type Period = '7d' | '30d' | '90d';

const STATS_DATA: Record<Period, StatItem[]> = {
  '7d': [
    { id: 'rev', label: 'Revenue', value: 12480, format: 'currency', delta: 0.084, trend: [8, 9, 8.5, 10, 11, 10.6, 12.4] },
    { id: 'users', label: 'Active users', value: 3214, delta: 0.031, trend: [30, 31, 29, 32, 31, 33, 32] },
    { id: 'conv', label: 'Conversion', value: 0.042, format: 'percent', delta: -0.012, trend: [4.5, 4.4, 4.6, 4.3, 4.2, 4.3, 4.2] },
    { id: 'churn', label: 'Churn', value: 0.018, format: 'percent', delta: -0.06, lowerIsBetter: true, trend: [2.2, 2.1, 2.0, 2.0, 1.9, 1.85, 1.8] },
  ],
  '30d': [
    { id: 'rev', label: 'Revenue', value: 48210, format: 'currency', delta: 0.126, trend: [30, 34, 33, 38, 36, 41, 44, 43, 48] },
    { id: 'users', label: 'Active users', value: 12930, delta: 0.072, trend: [100, 104, 103, 110, 112, 118, 121, 125, 129] },
    { id: 'conv', label: 'Conversion', value: 0.045, format: 'percent', delta: 0.021, trend: [4.1, 4.2, 4.1, 4.3, 4.4, 4.3, 4.5, 4.4, 4.5] },
    { id: 'churn', label: 'Churn', value: 0.021, format: 'percent', delta: 0.04, lowerIsBetter: true, trend: [1.9, 2.0, 1.95, 2.05, 2.0, 2.1, 2.08, 2.12, 2.1] },
  ],
  '90d': [
    { id: 'rev', label: 'Revenue', value: 131900, format: 'currency', delta: 0.218, trend: [80, 85, 90, 88, 97, 105, 110, 118, 125, 132] },
    { id: 'users', label: 'Active users', value: 35120, delta: 0.154, trend: [260, 270, 285, 290, 300, 312, 320, 335, 345, 351] },
    { id: 'conv', label: 'Conversion', value: 0.043, format: 'percent', delta: -0.008, trend: [4.4, 4.5, 4.3, 4.4, 4.2, 4.3, 4.4, 4.3, 4.3, 4.3] },
    { id: 'churn', label: 'Churn', value: 0.02, format: 'percent', delta: -0.11, lowerIsBetter: true, trend: [2.4, 2.35, 2.3, 2.2, 2.25, 2.1, 2.1, 2.05, 2.0, 2.0] },
  ],
};

const NAV_GROUPS: readonly SidebarNavGroup[] = [
  {
    id: 'ws',
    label: 'Workspace',
    items: [
      { id: 'overview', label: 'Overview', icon: 'dashboard' },
      { id: 'analytics', label: 'Analytics', icon: 'analytics', children: [{ id: 'revenue', label: 'Revenue' }, { id: 'retention', label: 'Retention' }] },
      { id: 'customers', label: 'Customers', icon: 'users', badge: 16 },
    ],
  },
  {
    id: 'admin',
    label: 'Administration',
    items: [
      { id: 'billing', label: 'Billing', icon: 'billing' },
      { id: 'settings', label: 'Settings', icon: 'settings' },
    ],
  },
];

const ACTIVITIES: readonly ActivityItem[] = [
  { id: 'a-1', actor: 'Maya Patel', actorInitials: 'MP', action: 'upgraded', target: 'Aether Energy', detail: 'Enterprise plan, 28 more seats', timestamp: '6m ago', category: 'billing', tone: 'success' },
  { id: 'a-2', actor: 'Liam Chen', actorInitials: 'LC', action: 'deployed', target: 'api-gateway v2.4.1', detail: 'us-east-1, no errors', timestamp: '38m ago', category: 'deploys', tone: 'primary' },
  { id: 'a-3', actor: 'Hannah Brooks', actorInitials: 'HB', action: 'rotated', target: 'webhook secret', detail: '4 endpoints verified', timestamp: '2h ago', category: 'security', tone: 'warning' },
];

const PRICING_PLANS: readonly PricingPlan[] = [
  { id: 'free', name: 'Open Source', description: 'Tokens, UI primitives, and 6 free blocks.', monthlyPrice: 0, annualPrice: 0, features: ['Design tokens', '11 spartan helm wrappers', '6 free blocks', 'MIT license'], ctaLabel: 'Start free' },
  { id: 'pro', name: 'Pro', description: 'All 16 blocks and 3 templates for solo builders.', monthlyPrice: 15, annualPrice: 12, priceSuffix: '/mo', badge: 'Popular', highlighted: true, features: ['All 16 blocks', '3 full-page templates', 'Pro MCP server', 'Lifetime updates'], ctaLabel: 'Get Pro' },
  { id: 'team', name: 'Team', description: 'Shared license for up to 10 developers.', monthlyPrice: 39, annualPrice: 29, priceSuffix: '/mo', features: ['Up to 10 seats', 'Priority support', 'Commercial license', 'Lifetime updates'], ctaLabel: 'Get Team' },
];

/**
 * Renders live interactive previews for all 6 free blocks from `@arc-ng/blocks`
 * and demo-only previews for Pro blocks. Each preview is its own `@defer` block, so a
 * page downloads only what it shows; previews are still prerendered on the server.
 */
@Component({
  selector: 'app-block-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ArcStatsOverview,
    ArcSidebarNav,
    ArcActivityFeed,
    ArcPricingPicker,
    ArcEmptyState,
    ArcAuthScreens,
    DemoDataTable,
    DemoKanbanBoard,
    DemoDateRangePicker,
    DemoTopBar,
    DemoAreaChartCard,
    DemoBarChartCard,
    DemoFileUpload,
    DemoMultiStepForm,
    DemoSettingsSections,
    DemoTeamMembers,
  ],
  host: { class: 'block min-w-0' },
  template: `
    @switch (slug()) {
      @case ('stats-overview') {
        @defer (on immediate; hydrate on immediate) {
          <arc-stats-overview
            title="Overview"
            description="Key metrics for your workspace."
            [stats]="stats()"
            [periods]="periods"
            [(period)]="period"
          />
        }
      }
      @case ('sidebar-nav') {
        @defer (on immediate; hydrate on immediate) {
          <div class="flex min-h-88 justify-start">
            <arc-sidebar-nav
              brandName="Arc-NG"
              brandSubtitle="Northstar Labs"
              [groups]="navGroups"
              footerTitle="Maya Patel"
              footerSubtitle="Owner"
              [(activeId)]="activeNavId"
              [(collapsed)]="sidebarCollapsed"
            />
          </div>
        }
      }
      @case ('activity-feed') {
        @defer (on immediate; hydrate on immediate) {
          <arc-activity-feed
            title="Recent activity"
            description="Live audit stream across billing, deploys, and security."
            [items]="activities"
            [categories]="activityCategories"
            [(category)]="activityCategory"
          />
        }
      }
      @case ('pricing-picker') {
        @defer (on immediate; hydrate on immediate) {
          <arc-pricing-picker
            title="Pricing plans"
            description="Transparent pricing for builders and teams."
            [plans]="pricingPlans"
            [(cycle)]="billingCycle"
          />
        }
      }
      @case ('empty-states') {
        @defer (on immediate; hydrate on immediate) {
          <div class="grid gap-4 sm:grid-cols-2">
            <arc-empty-state variant="no-data" [compact]="true" primaryActionLabel="Create item" />
            <arc-empty-state variant="no-results" [compact]="true" primaryActionLabel="Reset filters" />
            <arc-empty-state variant="error" [compact]="true" primaryActionLabel="Retry" />
            <arc-empty-state variant="coming-soon" [compact]="true" secondaryActionLabel="Notify me" />
          </div>
        }
      }
      @case ('auth-screens') {
        @defer (on immediate; hydrate on immediate) {
          <arc-auth-screens brandName="Arc-NG" [(mode)]="authMode" />
        }
      }
      @case ('data-table') {
        @defer (on immediate; hydrate on immediate) {
          <app-demo-data-table />
        }
      }
      @case ('kanban-board') {
        @defer (on immediate; hydrate on immediate) {
          <app-demo-kanban-board />
        }
      }
      @case ('date-range-picker') {
        @defer (on immediate; hydrate on immediate) {
          <app-demo-date-range-picker />
        }
      }
      @case ('top-bar') {
        @defer (on immediate; hydrate on immediate) {
          <app-demo-top-bar />
        }
      }
      @case ('area-chart-card') {
        @defer (on immediate; hydrate on immediate) {
          <app-demo-area-chart-card />
        }
      }
      @case ('bar-chart-card') {
        @defer (on immediate; hydrate on immediate) {
          <app-demo-bar-chart-card />
        }
      }
      @case ('file-upload') {
        @defer (on immediate; hydrate on immediate) {
          <app-demo-file-upload />
        }
      }
      @case ('multi-step-form') {
        @defer (on immediate; hydrate on immediate) {
          <app-demo-multi-step-form />
        }
      }
      @case ('settings-sections') {
        @defer (on immediate; hydrate on immediate) {
          <app-demo-settings-sections />
        }
      }
      @case ('team-members') {
        @defer (on immediate; hydrate on immediate) {
          <app-demo-team-members />
        }
      }
      @default {
        <p class="rounded-lg border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">
          No live preview for {{ slug() }} yet.
        </p>
      }
    }
  `,
})
export class BlockPreview {
  /** Block registry slug to render. */
  readonly slug = input.required<string>();

  protected readonly periods = [
    { value: '7d' as const, label: '7 days' },
    { value: '30d' as const, label: '30 days' },
    { value: '90d' as const, label: '90 days' },
  ];
  protected readonly period = signal<Period>('30d');
  protected readonly stats = computed(() => STATS_DATA[this.period()]);

  protected readonly navGroups = NAV_GROUPS;
  protected readonly activeNavId = signal('overview');
  protected readonly sidebarCollapsed = signal(false);

  protected readonly activities = ACTIVITIES;
  protected readonly activityCategories = [
    { value: 'all', label: 'All' },
    { value: 'billing', label: 'Billing' },
    { value: 'deploys', label: 'Deploys' },
    { value: 'security', label: 'Security' },
  ];
  protected readonly activityCategory = signal('all');

  protected readonly pricingPlans = PRICING_PLANS;
  protected readonly billingCycle = signal<BillingCycle>('annual');
  protected readonly authMode = signal<AuthMode>('sign-in');
}
