import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@arc-ng/ui';
import { EarlyAccess } from '../shared/early-access';
import { PageHeader } from '../shared/page-header';
import { PlanComparison } from '../shared/plan-comparison';
import { ProApps } from '../shared/pro-apps';
import { ProGroups } from '../shared/pro-groups';
import { ProHighlights } from '../shared/pro-highlights';
import { SITE_COUNTS } from '../site-data';

const AI_VALUE_POINTS = [
  {
    title: 'Reusable components instead of one-off generation',
    text: 'AI coding tools can draft UI fast, but regenerating similar tables, forms, and dialogs on every prompt creates drifting spacing, mixed patterns, and extra review work.',
  },
  {
    title: 'Consistent Tailwind v4 tokens and conventions',
    text: 'Every component and block shares the same tokens, light and dark mode rules, and RTL layout behaviour so screens added months apart still match.',
  },
  {
    title: 'Predictable Angular 22 signal APIs',
    text: 'Standalone components using input(), model(), and output() with documented inputs, keyboard notes, and copy-paste source you own inside your repository.',
  },
  {
    title: 'Built for AI-assisted workflows via MCP',
    text: 'The open-source MCP server lets Claude Code, Cursor, and VS Code search blocks and read design rules directly instead of guessing conventions.',
  },
] as const;

const STATUS_ROWS = [
  {
    stage: 'Available now (Free, MIT)',
    detail: `${SITE_COUNTS.components} UI components, ${SITE_COUNTS.freeBlocks} app blocks, the arc-ng CLI, the arc-ng-mcp server for free blocks, design tokens, dark mode, and RTL support.`,
  },
  {
    stage: 'In private repository (Pro, in development)',
    detail: `${SITE_COUNTS.proBlocks} Pro blocks and ${SITE_COUNTS.templates} full-page templates exist privately, with simplified interactive demos live on this site. All 15 blocks and 3 templates are render-tested against docs examples, and 9 of 15 Pro blocks currently have dedicated behavioural unit tests.`,
  },
  {
    stage: 'Planned (pending developer feedback)',
    detail: 'Expanded behavioural tests for the remaining Pro blocks, single-component lookup in the MCP server, and Pro delivery/licensing once demand is validated.',
  },
] as const;

/** Arc-NG Pro early-access overview, live simplified demos, status, and interest collection. */
@Component({
  selector: 'app-pro-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    EarlyAccess,
    HlmButtonImports,
    PageHeader,
    PlanComparison,
    ProApps,
    ProGroups,
    ProHighlights,
    RouterLink,
  ],
  template: `
    <app-page-header
      title="Build Angular applications faster with reusable building blocks"
      text="Arc-NG Pro is currently in development. We are validating demand and gathering feedback from Angular developers before its official release. No payment is required."
    >
      <a hlmBtn routerLink="/pro" fragment="early-access">Request Early Access</a>
    </app-page-header>
    <div class="site-container site-topics">
      <section aria-labelledby="why-arc-ng">
        <h2 id="why-arc-ng" class="text-title font-semibold">Why use Arc-NG when AI can generate UI</h2>
        <p class="mt-2 mb-6 max-w-[68ch] text-base/7 text-muted-foreground">
          Arc-NG is designed to work alongside AI coding tools, giving your team and your agent a consistent Angular 22 foundation instead of regenerating similar UI code from scratch.
        </p>
        <dl class="divide-y divide-border rounded-lg border border-border bg-card shadow-panel">
          @for (point of aiValuePoints; track point.title) {
            <div class="grid gap-x-8 gap-y-2 p-5 sm:grid-cols-[18rem_1fr]">
              <dt class="font-medium">{{ point.title }}</dt>
              <dd class="text-sm/6 text-muted-foreground">{{ point.text }}</dd>
            </div>
          }
        </dl>
      </section>

      <section aria-labelledby="templates">
        <h2 id="templates" class="mb-6 text-title font-semibold">{{ counts.templates }} full-page templates (live demos)</h2>
        <app-pro-apps />
      </section>

      <section aria-labelledby="all">
        <h2 id="all" class="mb-6 text-title font-semibold">{{ counts.proBlocks }} planned Pro blocks</h2>
        <app-pro-groups />
      </section>

      <section aria-labelledby="try">
        <h2 id="try" class="text-title font-semibold">Try six of them</h2>
        <p class="mt-2 mb-8 max-w-[60ch] text-base/7 text-muted-foreground">
          These are simplified demos so you can evaluate the interaction patterns. Each block page lists its full planned API.
        </p>
        <app-pro-highlights />
      </section>

      <section aria-labelledby="status">
        <h2 id="status" class="mb-4 text-title font-semibold">What is ready today vs. what is planned</h2>
        <dl class="divide-y divide-border rounded-lg border border-border bg-card shadow-panel">
          @for (row of statusRows; track row.stage) {
            <div class="grid gap-x-8 gap-y-2 p-5 sm:grid-cols-[18rem_1fr]">
              <dt class="font-medium">{{ row.stage }}</dt>
              <dd class="text-sm/6 text-muted-foreground">{{ row.detail }}</dd>
            </div>
          }
        </dl>
      </section>

      <section aria-labelledby="compare">
        <h2 id="compare" class="mb-4 text-title font-semibold">Free and Pro overview</h2>
        <app-plan-comparison />
      </section>

      <section id="early-access" aria-labelledby="early-access-heading" class="scroll-mt-32 lg:scroll-mt-20">
        <h2 id="early-access-heading" class="text-title font-semibold">Request Early Access</h2>
        <p class="mt-2 mb-6 max-w-[68ch] text-base/7 text-muted-foreground">
          Arc-NG Pro is not on sale yet. Early access may be offered to selected interested developers while we gather feedback on real Angular projects. Tell us which blocks you would actually use.
        </p>
        <app-early-access />
      </section>
    </div>
  `,
})
export class ProPage {
  protected readonly counts = SITE_COUNTS;
  protected readonly aiValuePoints = AI_VALUE_POINTS;
  protected readonly statusRows = STATUS_ROWS;
}
