import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmBadgeImports, HlmButtonImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck } from '@ng-icons/lucide';
import { SITE_COUNTS } from '../site-data';

const { components, freeBlocks, proBlocks, templates } = SITE_COUNTS;

const TIERS = [
  {
    id: 'free' as const,
    name: 'Arc-NG Free',
    status: 'Available now',
    note: 'Open source under the MIT licence. Install today with the CLI.',
    features: [
      `${components} standalone Angular 22 UI components`,
      `${freeBlocks} MIT-licensed app blocks`,
      'CLI (arc-ng) and MCP server (arc-ng-mcp) for all of them',
      'Tailwind CSS 4 design tokens, dark mode, and RTL support',
    ],
  },
  {
    id: 'pro' as const,
    name: 'Arc-NG Pro',
    status: 'In development',
    note: 'Not yet commercially available. Validating demand and gathering feedback first.',
    features: [
      `${proBlocks} private app blocks (kanban, permissions, audit log, date range, AI chat, and more)`,
      `${templates} full-page application templates (SaaS Admin, Analytics, CRM)`,
      'Interactive demos live on this site for evaluation',
      'No payment required — early access may be offered to selected developers',
    ],
  },
];

/** Free vs. upcoming Pro availability overview. No commercial checkout is exposed during demand validation. */
@Component({
  selector: 'app-plans',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmBadgeImports, HlmButtonImports, NgIcon, RouterLink],
  providers: [provideIcons({ lucideCheck })],
  host: { class: 'block' },
  template: `
    <div class="grid rounded-lg border border-border bg-card shadow-panel md:grid-cols-2">
      @for (tier of tiers; track tier.id) {
        <section
          class="flex flex-col p-6 border-border not-first:border-t md:not-first:border-s md:not-first:border-t-0"
          [attr.aria-label]="tier.name"
        >
          <div class="flex min-h-6 items-center justify-between gap-2">
            <h2 class="text-base font-semibold">{{ tier.name }}</h2>
            <span hlmBadge [variant]="tier.id === 'free' ? 'secondary' : 'outline'">{{ tier.status }}</span>
          </div>
          <p class="mt-2 text-sm/6 text-muted-foreground">{{ tier.note }}</p>
          <ul class="mt-6 mb-8 grid gap-2 text-sm/6">
            @for (feature of tier.features; track feature) {
              <li class="flex gap-2">
                <ng-icon name="lucideCheck" class="mt-1 icon-4 shrink-0" aria-hidden="true" />
                {{ feature }}
              </li>
            }
          </ul>
          <div class="mt-auto">
            @if (tier.id === 'free') {
              <a hlmBtn variant="outline" class="w-full" routerLink="/docs">Install Arc-NG Free</a>
            } @else {
              <a hlmBtn class="w-full" routerLink="/pro" fragment="early-access">Request Early Access</a>
            }
          </div>
        </section>
      }
    </div>
  `,
})
export class Plans {
  protected readonly tiers = TIERS;
}
