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
  type AuthProvider,
  type AuthSubmitPayload,
  type BillingCycle,
  type PricingPlan,
  type SidebarNavGroup,
  type StatItem,
} from '@arc-ng/blocks';
import { DemoReminderRun } from './demos/demo-agent-steps';
import { DemoMessageList, DemoPromptInput } from './demos/demo-ai-free';
import { DemoMonthsChart, DemoRevenueChart } from './demos/demo-charts';
import { AgentRunApprovalExample } from './demos/blocks/agent-run/approval';
import { RunCheckpointsHistoryExample } from './demos/blocks/run-checkpoints/history';
import { ApprovalQueueQueueExample } from './demos/blocks/approval-queue/queue';
import { ToolUsageWeekExample } from './demos/blocks/tool-usage/week';
import { ModelPickerFamousExample } from './demos/blocks/model-picker/famous';
import { BillingOverviewWorkspaceExample } from './demos/blocks/billing-overview/workspace';
import { PermissionsMatrixRolesExample } from './demos/blocks/permissions-matrix/roles';
import { AuditLogTrailExample } from './demos/blocks/audit-log/trail';
import { NotificationsInboxFeedExample } from './demos/blocks/notifications-inbox/feed';
import { DonutChartCardRevenueExample } from './demos/blocks/donut-chart-card/revenue';
import { FeatureComparisonMatrixExample } from './demos/blocks/feature-comparison/matrix';
import { FaqSectionSplitExample } from './demos/blocks/faq-section/split';
import { CtaFooterCompleteExample } from './demos/blocks/cta-footer/complete';
import { DemoDataChat } from './demos/demo-chat-panel';
import { DemoCustomersTable } from './demos/demo-customers-table';
import { DemoDateRangePicker } from './demos/demo-date-range-picker';
import { DemoFileUpload } from './demos/demo-file-upload';
import { DemoKanbanBoard } from './demos/demo-kanban-board';
import { DemoReply } from './demos/demo-message-actions';
import { DemoMultiStepForm } from './demos/demo-multi-step-form';
import { DemoSettingsSections } from './demos/demo-settings-sections';
import { DemoAskScreen } from './demos/demo-suggested-prompts';
import { DemoTeamMembers } from './demos/demo-team-members';
import { DemoTopBar } from './demos/demo-top-bar';
import { DemoChatContext } from './demos/demo-usage-meter';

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

/**
 * Renders live interactive previews for the free blocks from `@arc-ng/blocks`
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
    DemoCustomersTable,
    DemoKanbanBoard,
    DemoDateRangePicker,
    DemoTopBar,
    DemoRevenueChart,
    DemoMonthsChart,
    DemoFileUpload,
    DemoMultiStepForm,
    DemoSettingsSections,
    DemoTeamMembers,
    DemoPromptInput,
    DemoMessageList,
    AgentRunApprovalExample,
    RunCheckpointsHistoryExample,
    ApprovalQueueQueueExample,
    ToolUsageWeekExample,
    ModelPickerFamousExample,
    BillingOverviewWorkspaceExample,
    PermissionsMatrixRolesExample,
    AuditLogTrailExample,
    NotificationsInboxFeedExample,
    DonutChartCardRevenueExample,
    FeatureComparisonMatrixExample,
    FaqSectionSplitExample,
    CtaFooterCompleteExample,
    DemoDataChat,
    DemoReminderRun,
    DemoReply,
    DemoChatContext,
    DemoAskScreen,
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
          <div class="flex min-h-96 flex-col overflow-hidden rounded-lg border border-border bg-background md:flex-row">
            <arc-sidebar-nav
              brandName="Northstar"
              brandSubtitle="Analytics"
              [groups]="navGroups"
              footerTitle="Maya Patel"
              footerSubtitle="Owner"
              [(activeId)]="activeNavId"
              [(collapsed)]="sidebarCollapsed"
            />
            <div class="grid flex-1 content-start gap-4 p-6" aria-hidden="true">
              <span class="h-5 w-40 rounded-md bg-accent"></span>
              <span class="grid grid-cols-2 gap-4"><span class="h-20 rounded-lg shadow-panel border border-border bg-card"></span><span class="h-20 rounded-lg shadow-panel border border-border bg-card"></span></span>
              <span class="h-40 rounded-lg shadow-panel border border-border bg-card"></span>
            </div>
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
            [clickableItems]="false"
            [(category)]="activityCategory"
          />
        }
      }
      @case ('pricing-picker') {
        @defer (on immediate; hydrate on immediate) {
          <arc-pricing-picker
            title="Choose a plan"
            description="Change or cancel at any time."
            [plans]="pricingPlans"
            [(cycle)]="billingCycle"
          />
        }
      }
      @case ('empty-states') {
        @defer (on immediate; hydrate on immediate) {
          <div class="grid gap-4 sm:grid-cols-2">
            <arc-empty-state variant="no-data" [compact]="true" primaryActionLabel="Create item" (primaryAction)="emptyFeedback.set('Opened the form to create your first item.')" />
            <arc-empty-state variant="no-results" [compact]="true" primaryActionLabel="Reset filters" (primaryAction)="emptyFeedback.set('Filters cleared.')" />
            <arc-empty-state variant="error" [compact]="true" primaryActionLabel="Retry" (primaryAction)="emptyFeedback.set('Tried loading the data again.')" />
            <arc-empty-state variant="coming-soon" [compact]="true" secondaryActionLabel="Notify me" (secondaryAction)="emptyFeedback.set('Added to the release notification list.')" />
          </div>
          <p class="mt-3 min-h-5 text-center text-sm text-muted-foreground" role="status">{{ emptyFeedback() }}</p>
        }
      }
      @case ('auth-screens') {
        @defer (on immediate; hydrate on immediate) {
          <arc-auth-screens
            brandName="Northstar"
            [successMessage]="authFeedback()"
            [(mode)]="authMode"
            (modeChange)="authFeedback.set(undefined)"
            (authSubmit)="onAuthSubmit($event)"
            (providerSelect)="onAuthProvider($event)"
          />
        }
      }
      @case ('data-table') {
        @defer (on immediate; hydrate on immediate) {
          <app-demo-customers-table />
        }
      }
      @case ('kanban-board') {
        @defer (on immediate; hydrate on immediate) {
          <app-demo-kanban-board description="Drag a card to another column, or change the order inside one." />
        }
      }
      @case ('date-range-picker') {
        @defer (on immediate; hydrate on immediate) {
          <app-demo-date-range-picker description="Choose a quick range, or two days." />
        }
      }
      @case ('top-bar') {
        @defer (on immediate; hydrate on immediate) {
          <div class="overflow-hidden rounded-lg border border-border bg-background p-3">
            <app-demo-top-bar />
            <div class="grid gap-4 p-3 pt-6" aria-hidden="true">
              <span class="h-5 w-40 rounded-md bg-accent"></span>
              <span class="grid grid-cols-3 gap-4">
                <span class="h-20 rounded-lg shadow-panel border border-border bg-card"></span><span class="h-20 rounded-lg shadow-panel border border-border bg-card"></span
                ><span class="h-20 rounded-lg shadow-panel border border-border bg-card"></span>
              </span>
              <span class="h-32 rounded-lg shadow-panel border border-border bg-card"></span>
            </div>
          </div>
        }
      }
      @case ('area-chart-card') {
        @defer (on immediate; hydrate on immediate) {
          <app-demo-revenue-chart />
        }
      }
      @case ('bar-chart-card') {
        @defer (on immediate; hydrate on immediate) {
          <app-demo-months-chart />
        }
      }
      @case ('file-upload') {
        @defer (on immediate; hydrate on immediate) {
          <app-demo-file-upload description="Attach documents to this workspace." />
        }
      }
      @case ('multi-step-form') {
        @defer (on immediate; hydrate on immediate) {
          <app-demo-multi-step-form description="Two short steps." />
        }
      }
      @case ('settings-sections') {
        @defer (on immediate; hydrate on immediate) {
          <app-demo-settings-sections />
        }
      }
      @case ('team-members') {
        @defer (on immediate; hydrate on immediate) {
          <app-demo-team-members description="Invite people and set their access." [seatLimit]="5" />
        }
      }
      @case ('prompt-input') {
        @defer (on immediate; hydrate on immediate) {
          <app-demo-prompt-input />
        }
      }
      @case ('message-list') {
        @defer (on immediate; hydrate on immediate) {
          <app-demo-message-list />
        }
      }
      @case ('agent-steps') {
        @defer (on immediate; hydrate on immediate) {
          <app-demo-reminder-run />
        }
      }
      @case ('agent-run') {
        @defer (on immediate; hydrate on immediate) {
          <app-agent-run-approval-example />
        }
      }
      @case ('run-checkpoints') {
        @defer (on immediate; hydrate on immediate) {
          <app-run-checkpoints-history-example />
        }
      }
      @case ('approval-queue') {
        @defer (on immediate; hydrate on immediate) {
          <app-approval-queue-queue-example />
        }
      }
      @case ('tool-usage') {
        @defer (on immediate; hydrate on immediate) {
          <app-tool-usage-week-example />
        }
      }
      @case ('model-picker') {
        @defer (on immediate; hydrate on immediate) {
          <app-model-picker-famous-example />
        }
      }
      @case ('chat-panel') {
        @defer (on immediate; hydrate on immediate) {
          <app-demo-data-chat />
        }
      }
      @case ('message-actions') {
        @defer (on immediate; hydrate on immediate) {
          <app-demo-reply />
        }
      }
      @case ('suggested-prompts') {
        @defer (on immediate; hydrate on immediate) {
          <app-demo-ask-screen />
        }
      }
      @case ('usage-meter') {
        @defer (on immediate; hydrate on immediate) {
          <app-demo-chat-context />
        }
      }
      @case ('billing-overview') {
        @defer (on immediate; hydrate on immediate) {
          <app-billing-overview-workspace-example />
        }
      }
      @case ('permissions-matrix') {
        @defer (on immediate; hydrate on immediate) {
          <app-permissions-matrix-roles-example />
        }
      }
      @case ('audit-log') {
        @defer (on immediate; hydrate on immediate) {
          <app-audit-log-trail-example />
        }
      }
      @case ('notifications-inbox') {
        @defer (on immediate; hydrate on immediate) {
          <app-notifications-inbox-feed-example />
        }
      }
      @case ('donut-chart-card') {
        @defer (on immediate; hydrate on immediate) {
          <app-donut-chart-card-revenue-example />
        }
      }
      @case ('feature-comparison') {
        @defer (on immediate; hydrate on immediate) {
          <app-feature-comparison-matrix-example />
        }
      }
      @case ('faq-section') {
        @defer (on immediate; hydrate on immediate) {
          <app-faq-section-split-example />
        }
      }
      @case ('cta-footer') {
        @defer (on immediate; hydrate on immediate) {
          <app-cta-footer-complete-example />
        }
      }
      @default {
        <p class="rounded-lg shadow-panel border border-border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">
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
  protected readonly authFeedback = signal<string | undefined>(undefined);
  protected readonly emptyFeedback = signal('');

  protected onAuthSubmit(payload: AuthSubmitPayload): void {
    this.authFeedback.set(
      payload.mode === 'reset'
        ? `Password reset link sent to ${payload.email}.`
        : payload.mode === 'sign-up'
          ? `Account created for ${payload.email}.`
          : `Signed in as ${payload.email}.`,
    );
  }

  protected onAuthProvider(provider: AuthProvider): void {
    this.authFeedback.set(`Continued with ${provider.label}.`);
  }
}
