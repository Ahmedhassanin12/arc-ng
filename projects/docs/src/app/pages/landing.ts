import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ArcPricingPicker,
  ArcStatsOverview,
  type BillingCycle,
  type PricingPlan,
  type StatItem,
} from '@arc-ng/blocks';
import { HlmButtonImports, HlmInputImports } from '@arc-ng/ui';
import { REGISTRY_BLOCKS } from '../generated/registry-catalog';
import { SITE_CONFIG } from '../site.config';

type Period = '7d' | '30d' | '90d';

const HERO_STATS: Record<Period, StatItem[]> = {
  '7d': [
    { id: 'rev', label: 'MRR', value: 12480, format: 'currency', delta: 0.084, trend: [8, 9, 8.7, 10, 11, 10.8, 12.4] },
    { id: 'users', label: 'Active users', value: 3214, delta: 0.031, trend: [30, 31, 29, 32, 31, 33, 32] },
    { id: 'conv', label: 'Conversion', value: 0.042, format: 'percent', delta: -0.012, trend: [4.5, 4.4, 4.6, 4.3, 4.2, 4.3, 4.2] },
    { id: 'churn', label: 'Churn', value: 0.018, format: 'percent', delta: -0.06, lowerIsBetter: true, trend: [2.2, 2.1, 2.0, 2.0, 1.9, 1.85, 1.8] },
  ],
  '30d': [
    { id: 'rev', label: 'MRR', value: 48210, format: 'currency', delta: 0.126, trend: [30, 34, 33, 38, 36, 41, 44, 43, 48] },
    { id: 'users', label: 'Active users', value: 12930, delta: 0.072, trend: [100, 104, 103, 110, 112, 118, 121, 125, 129] },
    { id: 'conv', label: 'Conversion', value: 0.045, format: 'percent', delta: 0.021, trend: [4.1, 4.2, 4.1, 4.3, 4.4, 4.3, 4.5, 4.4, 4.5] },
    { id: 'churn', label: 'Churn', value: 0.021, format: 'percent', delta: 0.04, lowerIsBetter: true, trend: [1.9, 2.0, 1.95, 2.05, 2.0, 2.1, 2.08, 2.12, 2.1] },
  ],
  '90d': [
    { id: 'rev', label: 'MRR', value: 131900, format: 'currency', delta: 0.218, trend: [80, 85, 90, 88, 97, 105, 110, 118, 125, 132] },
    { id: 'users', label: 'Active users', value: 35120, delta: 0.154, trend: [260, 270, 285, 290, 300, 312, 320, 335, 345, 351] },
    { id: 'conv', label: 'Conversion', value: 0.043, format: 'percent', delta: -0.008, trend: [4.4, 4.5, 4.3, 4.4, 4.2, 4.3, 4.4, 4.3, 4.3, 4.3] },
    { id: 'churn', label: 'Churn', value: 0.02, format: 'percent', delta: -0.11, lowerIsBetter: true, trend: [2.4, 2.35, 2.3, 2.2, 2.25, 2.1, 2.1, 2.05, 2.0, 2.0] },
  ],
};

interface FaqItem {
  readonly q: string;
  readonly a: string;
}

const FAQS: readonly FaqItem[] = [
  {
    q: 'Do I need a runtime dependency to use Arc-NG blocks?',
    a: 'No proprietary package is required. The CLI copies block source code directly into your repository alongside MIT design tokens and spartan-ng helm wrappers, so you own every line.',
  },
  {
    q: 'Which Angular and Tailwind versions are supported?',
    a: 'Arc-NG targets Angular 22 (standalone, zoneless, signals-first) and Tailwind CSS v4 with semantic CSS custom properties. Dark mode works by toggling .dark on document.documentElement.',
  },
  {
    q: 'What is included in the Free vs Pro tier?',
    a: 'The Free tier is MIT-licensed and includes tokens.css, UI primitives, 11 spartan-ng helm wrappers, and 6 core blocks. Pro unlocks all 16 blocks, 3 full-page templates, and Pro MCP server access.',
  },
  {
    q: 'Are Personal and Team licenses one-time payments?',
    a: 'Yes. Pay once for lifetime updates across future blocks and templates. Personal covers 1 developer; Team covers up to 10 developers.',
  },
  {
    q: 'How does the MCP server work with AI coding agents?',
    a: 'Run `npx -y arc-ng-mcp` in Claude Code, Cursor, or VS Code. Agents can search blocks, inspect APIs, read AGENTS.md conventions, and fetch design tokens automatically.',
  },
];

@Component({
  selector: 'app-landing',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, ArcStatsOverview, ArcPricingPicker, HlmButtonImports, HlmInputImports],
  template: `
    <div class="flex flex-col gap-20 pb-12">
      <!-- Hero -->
      <section class="pt-4 sm:pt-8">
        <div class="mx-auto max-w-3xl text-center">
          <p class="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-card">
            <span class="size-1.5 rounded-full bg-success" aria-hidden="true"></span>
            Angular 22 · Signals · Tailwind v4 · spartan-ng
          </p>
          <h1 class="mt-6 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Motion-polished dashboard blocks for Angular 22
          </h1>
          <p class="mx-auto mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg">
            Ship crisp, accessible SaaS dashboards in minutes. 16 copy-paste blocks, 3 full-page
            templates, a registry CLI, and an MCP server built strictly on signals and design tokens.
          </p>

          <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a hlmBtn size="lg" routerLink="/blocks">Browse {{ totalBlocks }} blocks</a>
            <a hlmBtn size="lg" variant="outline" href="#pricing">Get Pro — &#36;{{ site.pricing.personal }}</a>
          </div>

          <div class="mt-6 flex flex-wrap items-center justify-center gap-2">
            <code class="rounded-lg border bg-card px-3.5 py-2 text-xs font-medium text-foreground shadow-card sm:text-sm">
              npx arc-ng init
            </code>
            <button
              hlmBtn
              type="button"
              variant="secondary"
              size="sm"
              (click)="copyInstall()"
            >
              {{ copiedInit() ? 'Copied' : 'Copy' }}
            </button>
          </div>
        </div>

        <!-- Live interactive preview -->
        <div class="mt-12 rounded-2xl border bg-muted/40 p-4 shadow-card sm:p-6">
          <div class="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span class="font-medium text-foreground">Live preview · stats-overview (free)</span>
            <a
              routerLink="/blocks/stats-overview"
              class="font-medium text-primary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
            >
              Inspect source &amp; API →
            </a>
          </div>
          <arc-stats-overview
            title="Revenue snapshot"
            description="Interactive KPIs with tweened count-up values and sparklines."
            [stats]="heroStats()"
            [periods]="periods"
            [(period)]="heroPeriod"
          />
        </div>
      </section>

      <!-- Architecture pillars -->
      <section aria-labelledby="pillars-heading">
        <h2 id="pillars-heading" class="sr-only">Core architecture</h2>
        <div class="grid gap-4 md:grid-cols-3">
          <article class="rounded-xl border bg-card p-6 text-card-foreground shadow-card">
            <h3 class="text-base font-semibold">Signals-only Angular 22</h3>
            <p class="mt-2 text-sm text-muted-foreground">
              Standalone OnPush components, zoneless-ready, strict TypeScript with zero
              &#64;Input decorators and zero RxJS boilerplate for local state.
            </p>
          </article>
          <article class="rounded-xl border bg-card p-6 text-card-foreground shadow-card">
            <h3 class="text-base font-semibold">Token-native theming</h3>
            <p class="mt-2 text-sm text-muted-foreground">
              Tailwind CSS v4 semantic tokens power light and dark modes automatically — including
              CDK overlay portals from &#64;spartan-ng/brain.
            </p>
          </article>
          <article class="rounded-xl border bg-card p-6 text-card-foreground shadow-card">
            <h3 class="text-base font-semibold">CLI &amp; MCP server</h3>
            <p class="mt-2 text-sm text-muted-foreground">
              Install any block with <code class="rounded bg-muted px-1 py-0.5 text-xs">npx arc-ng add</code>
              or connect <code class="rounded bg-muted px-1 py-0.5 text-xs">arc-ng-mcp</code> so
              AI agents follow your conventions.
            </p>
          </article>
        </div>
      </section>

      <!-- Free vs Pro comparison -->
      <section aria-labelledby="compare-heading">
        <header class="mb-6">
          <h2 id="compare-heading" class="text-2xl font-semibold tracking-tight">Free vs Pro</h2>
          <p class="mt-1 text-sm text-muted-foreground">
            Start with MIT-licensed essentials and upgrade once when you need advanced workflows and templates.
          </p>
        </header>

        <div class="grid gap-6 md:grid-cols-2">
          <article class="rounded-xl border bg-card p-6 text-card-foreground shadow-card">
            <div class="flex items-center justify-between gap-2">
              <h3 class="text-lg font-semibold">Free (MIT)</h3>
              <span class="rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-semibold text-success">
                {{ freeBlocks.length }} blocks
              </span>
            </div>
            <p class="mt-1 text-sm text-muted-foreground">
              Everything needed to adopt Arc-NG tokens and core dashboard UI.
            </p>
            <ul class="mt-5 grid gap-2 text-sm">
              @for (b of freeBlocks; track b.name) {
                <li class="flex items-center justify-between gap-2 border-b border-border/60 pb-2 last:border-b-0 last:pb-0">
                  <a
                    [routerLink]="['/blocks', b.name]"
                    class="font-medium text-foreground outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {{ b.title }}
                  </a>
                  <span class="text-xs text-muted-foreground">{{ b.category }}</span>
                </li>
              }
            </ul>
          </article>

          <article class="rounded-xl border border-primary/40 bg-card p-6 text-card-foreground shadow-card">
            <div class="flex items-center justify-between gap-2">
              <h3 class="text-lg font-semibold">Pro</h3>
              <span class="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
                {{ proBlocks.length }} blocks + 3 templates
              </span>
            </div>
            <p class="mt-1 text-sm text-muted-foreground">
              Complex interactive blocks, full-page dashboards, and Pro MCP access.
            </p>
            <ul class="mt-5 grid gap-2 text-sm sm:grid-cols-2">
              @for (b of proBlocks; track b.name) {
                <li class="flex items-center gap-2">
                  <span class="size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true"></span>
                  <a
                    [routerLink]="['/blocks', b.name]"
                    class="truncate font-medium text-foreground outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {{ b.title }}
                  </a>
                </li>
              }
            </ul>
            <div class="mt-5 flex flex-wrap gap-2 border-t pt-4">
              <a routerLink="/templates" class="text-sm font-medium text-primary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring">
                Explore SaaS Admin, Analytics &amp; CRM templates →
              </a>
            </div>
          </article>
        </div>
      </section>

      <!-- Pricing -->
      <section id="pricing" class="scroll-mt-8">
        <arc-pricing-picker
          title="One-time pricing"
          description="Pay once, own the source forever. No recurring lock-in."
          [plans]="pricingPlans"
          [(cycle)]="billingCycle"
          (planSelect)="onPlanSelect($event)"
        />
        @if (checkoutNotice()) {
          <p
            class="mt-4 rounded-lg border bg-card px-4 py-2.5 text-center text-sm text-muted-foreground shadow-card"
            aria-live="polite"
          >
            {{ checkoutNotice() }}
          </p>
        }
      </section>

      <!-- FAQ -->
      <section aria-labelledby="faq-heading" class="mx-auto w-full max-w-3xl">
        <header class="mb-6 text-center">
          <h2 id="faq-heading" class="text-2xl font-semibold tracking-tight">Frequently asked questions</h2>
        </header>
        <div class="flex flex-col gap-3">
          @for (item of faqs; track item.q) {
            <details class="group rounded-xl border bg-card px-5 py-4 text-card-foreground shadow-card">
              <summary class="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span>{{ item.q }}</span>
                <span class="shrink-0 text-muted-foreground transition-transform duration-(--duration-fast) group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p class="mt-3 text-sm leading-relaxed text-muted-foreground">{{ item.a }}</p>
            </details>
          }
        </div>
      </section>

      <!-- Waitlist -->
      <section aria-labelledby="waitlist-heading" class="mx-auto w-full max-w-2xl rounded-2xl border bg-card p-6 text-center text-card-foreground shadow-card sm:p-8">
        <h2 id="waitlist-heading" class="text-xl font-semibold tracking-tight">Get notified on new blocks</h2>
        <p class="mt-1.5 text-sm text-muted-foreground">
          Occasional release notes when new blocks, templates, or Angular updates ship. No spam.
        </p>
        <form class="mx-auto mt-6 flex max-w-md flex-col gap-2 sm:flex-row" (submit)="submitWaitlist($event)">
          <label for="waitlist-email" class="sr-only">Email address</label>
          <input
            id="waitlist-email"
            hlmInput
            type="email"
            required
            placeholder="you@company.com"
            class="flex-1"
            [value]="waitlistEmail()"
            (input)="onEmailInput($event)"
          />
          <button hlmBtn type="submit" [disabled]="waitlistStatus() === 'submitting'">
            {{ waitlistStatus() === 'submitting' ? 'Joining...' : 'Join waitlist' }}
          </button>
        </form>
        @if (waitlistMessage()) {
          <p
            class="mt-3 text-xs font-medium"
            [class.text-success]="waitlistStatus() === 'done'"
            [class.text-danger]="waitlistStatus() === 'error'"
            aria-live="polite"
          >
            {{ waitlistMessage() }}
          </p>
        }
      </section>
    </div>
  `,
})
export class Landing {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  protected readonly site = SITE_CONFIG;
  protected readonly totalBlocks = REGISTRY_BLOCKS.length;
  protected readonly freeBlocks = REGISTRY_BLOCKS.filter((b) => b.tier === 'free');
  protected readonly proBlocks = REGISTRY_BLOCKS.filter((b) => b.tier === 'pro');
  protected readonly faqs = FAQS;

  protected readonly periods = [
    { value: '7d' as const, label: '7 days' },
    { value: '30d' as const, label: '30 days' },
    { value: '90d' as const, label: '90 days' },
  ];
  protected readonly heroPeriod = signal<Period>('30d');
  protected readonly heroStats = computed(() => HERO_STATS[this.heroPeriod()]);

  protected readonly copiedInit = signal(false);
  protected readonly checkoutNotice = signal('');
  protected readonly billingCycle = signal<BillingCycle>('annual');

  protected readonly pricingPlans: readonly PricingPlan[] = [
    {
      id: 'free',
      name: 'Open Source',
      description: 'Core tokens, primitives, and 6 free dashboard blocks.',
      monthlyPrice: 0,
      annualPrice: 0,
      features: [
        'Light & dark design tokens (MIT)',
        '11 spartan-ng helm wrappers',
        '6 free dashboard blocks',
        'Free MCP server access',
      ],
      ctaLabel: 'Browse free blocks',
    },
    {
      id: 'personal',
      name: 'Pro Personal',
      description: 'Complete block catalog and templates for solo builders.',
      monthlyPrice: SITE_CONFIG.pricing.personal,
      annualPrice: SITE_CONFIG.pricing.personal,
      priceSuffix: ' one-time',
      badge: 'Most popular',
      highlighted: true,
      features: [
        'All 16 dashboard blocks',
        'SaaS Admin, Analytics & CRM templates',
        'CLI + Pro MCP server key',
        'Lifetime updates for 1 developer',
      ],
      ctaLabel: 'Buy Personal',
    },
    {
      id: 'team',
      name: 'Pro Team',
      description: 'Shared commercial license for product engineering teams.',
      monthlyPrice: SITE_CONFIG.pricing.team,
      annualPrice: SITE_CONFIG.pricing.team,
      priceSuffix: ' one-time',
      features: [
        'Everything in Pro Personal',
        'Up to 10 developers',
        'Commercial client projects included',
        'Lifetime updates & priority issues',
      ],
      ctaLabel: 'Buy Team',
    },
  ];

  protected readonly waitlistEmail = signal('');
  protected readonly waitlistStatus = signal<'idle' | 'submitting' | 'done' | 'error'>('idle');
  protected readonly waitlistMessage = signal('');

  protected copyInstall(): void {
    if (!this.isBrowser) return;
    navigator.clipboard?.writeText('npx arc-ng init').catch(() => undefined);
    this.copiedInit.set(true);
    setTimeout(() => this.copiedInit.set(false), 1800);
  }

  protected onPlanSelect(event: { readonly plan: PricingPlan; readonly cycle: BillingCycle }): void {
    if (event.plan.id === 'free') {
      this.checkoutNotice.set('Free tier is ready right now — run `npx arc-ng init` or browse /blocks.');
      return;
    }
    const url =
      event.plan.id === 'team' ? SITE_CONFIG.checkoutUrls.team : SITE_CONFIG.checkoutUrls.personal;
    if (this.isBrowser && !url.includes('placeholder')) {
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }
    this.checkoutNotice.set(
      `Checkout link for ${event.plan.name} is configured in projects/docs/src/app/site.config.ts.`,
    );
  }

  protected onEmailInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.waitlistEmail.set(target?.value ?? '');
  }

  protected async submitWaitlist(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    const email = this.waitlistEmail().trim();
    if (!email || !email.includes('@')) {
      this.waitlistStatus.set('error');
      this.waitlistMessage.set('Please enter a valid email address.');
      return;
    }
    this.waitlistStatus.set('submitting');
    if (SITE_CONFIG.waitlistEndpoint) {
      try {
        const res = await fetch(SITE_CONFIG.waitlistEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
        if (!res.ok) throw new Error('Request failed');
      } catch {
        this.waitlistStatus.set('error');
        this.waitlistMessage.set('Could not join right now. Please try again later.');
        return;
      }
    }
    this.waitlistStatus.set('done');
    this.waitlistMessage.set(`You're on the list — we'll notify ${email} when new blocks ship.`);
    this.waitlistEmail.set('');
  }
}
