import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck } from '@ng-icons/lucide';
import { SITE_CONFIG } from '../site.config';
import { SITE_COUNTS } from '../site-data';

const { components, blocks, freeBlocks, templates } = SITE_COUNTS;

const PLANS = [
  {
    id: 'free' as const,
    name: 'Free',
    price: 0,
    note: 'For every project',
    features: [`${components} components`, `${freeBlocks} blocks`, 'MCP server for the free blocks', 'MIT licence'],
  },
  {
    id: 'personal' as const,
    name: 'Personal',
    price: SITE_CONFIG.pricing.personal,
    note: 'Paid once, for one developer',
    features: ['Everything in Free', `All ${blocks} blocks`, `${templates} full-page templates`, 'MCP server for everything', 'Later updates included'],
  },
  {
    id: 'team' as const,
    name: 'Team',
    price: SITE_CONFIG.pricing.team,
    note: 'Paid once, for up to 10 developers',
    features: ['Everything in Personal', 'One licence for the whole team', 'Later updates included'],
  },
];

/** The three plans side by side. Checkout links come from `site.config.ts`. */
@Component({
  selector: 'app-plans',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, NgIcon, RouterLink],
  providers: [provideIcons({ lucideCheck })],
  host: { class: 'block' },
  template: `
    <div class="grid divide-y divide-border rounded-lg shadow-panel border border-border bg-card md:grid-cols-3 md:divide-x md:divide-y-0">
      @for (plan of plans; track plan.id) {
        <section class="flex flex-col p-6" [attr.aria-label]="plan.name">
          <h2 class="text-base font-semibold">{{ plan.name }}</h2>
          <p class="mt-3 text-figure font-semibold">&#36;{{ plan.price }}</p>
          <p class="mt-1 text-sm text-muted-foreground">{{ plan.note }}</p>
          <ul class="mt-6 mb-8 grid gap-2 text-sm/6">
            @for (feature of plan.features; track feature) {
              <li class="flex gap-2">
                <ng-icon name="lucideCheck" class="mt-1 icon-4 shrink-0" aria-hidden="true" />
                {{ feature }}
              </li>
            }
          </ul>
          <div class="mt-auto">
            @if (plan.id === 'free') {
              <a hlmBtn variant="outline" class="w-full" routerLink="/docs">Install Arc-NG</a>
            } @else if (site.checkoutUrls[plan.id]) {
              <a hlmBtn class="w-full" [variant]="plan.id === 'personal' ? 'default' : 'outline'" [href]="site.checkoutUrls[plan.id]">
                Buy {{ plan.name }} for &#36;{{ plan.price }}
              </a>
            } @else {
              <p class="flex min-h-9 items-center justify-center rounded-md bg-muted px-3 text-sm">Not on sale yet</p>
            }
          </div>
        </section>
      }
    </div>
    @if (!onSale) {
      <p class="mt-4 max-w-[68ch] text-sm/6 text-muted-foreground">
        Watch the project on <a [href]="site.githubUrl" class="site-link">GitHub</a> to hear when it goes on sale.
      </p>
    }
  `,
})
export class Plans {
  protected readonly site = SITE_CONFIG;
  protected readonly plans = PLANS;
  protected readonly onSale = Boolean(SITE_CONFIG.checkoutUrls.personal || SITE_CONFIG.checkoutUrls.team);
}
