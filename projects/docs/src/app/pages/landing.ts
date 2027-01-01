import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@arc-ng/ui';
import { AgentSession } from '../home/agent-session';
import { BrandPlayground } from '../home/brand-playground';
import { DetailTiles } from '../home/detail-tiles';
import { HeroBento } from '../home/hero-bento';
import { HomeSection } from '../home/home-section';
import { LibraryStages } from '../home/library-stages';
import { LiveApps } from '../home/live-apps';
import { McpOrbit } from '../home/mcp-orbit';
import { FaqList, type FaqEntry } from '../shared/faq-list';
import { SetupPanel } from '../shared/setup-panel';
import { SITE_COUNTS } from '../site-data';

const { components, blocks, proBlocks, templates } = SITE_COUNTS;

const FAQ: readonly FaqEntry[] = [
  {
    question: 'Which Angular versions does it support?',
    answer: 'Angular 22 and later, with Tailwind CSS 4. Components are standalone and use signals.',
  },
  {
    question: 'What is the difference between components and blocks?',
    answer: `A component is one small piece, such as a button or a select. A block is a finished part of an app made from components, such as a sign-in form, a chat or a settings page. There are ${components} components and ${blocks} blocks.`,
  },
  {
    question: 'What can I build with it?',
    answer:
      'Any web app people sign in to: a customer portal, a booking or finance app, an AI assistant, a CRM, an internal tool or a dashboard. There are no blocks for marketing pages or online shops yet.',
    link: { label: 'See all blocks', path: '/blocks' },
  },
  {
    question: 'Why use a component library when AI can generate UI?',
    answer:
      'Generating fresh markup on every prompt often leads to inconsistent spacing, custom CSS drift, missing keyboard behaviour, and broken dark or RTL layouts. Arc-NG gives both you and your AI agent reusable Angular 22 components, predictable signal APIs, consistent design tokens, and documented examples via MCP.',
    link: { label: 'Read the AI docs', path: '/docs/ai' },
  },
  {
    question: 'What is the status of Arc-NG Pro?',
    answer: `Arc-NG Pro is currently in development and not yet on sale. It contains ${proBlocks} private blocks (such as the kanban board, permissions matrix, audit log, date range picker, and AI chat blocks) and ${templates} full-page templates. You can try simplified demos on this site and request early access.`,
    link: { label: 'Explore Pro and early access', path: '/pro' },
  },
];

@Component({
  selector: 'app-landing',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AgentSession,
    BrandPlayground,
    DetailTiles,
    FaqList,
    HeroBento,
    HlmButtonImports,
    HomeSection,
    LibraryStages,
    LiveApps,
    McpOrbit,
    RouterLink,
    SetupPanel,
  ],
  template: `
    <div class="site-landing-shell">
      <div class="site-landing-inner">
        <app-hero-bento />

        <app-home-section
          name="library"
          layout="stacked"
          title="Explore the library."
          mutedTitle="Components, blocks, and whole apps."
          text="Every component, block, and template shares one token system, so what you add today matches what you add next month."
        >
          <app-library-stages />
        </app-home-section>

        <app-home-section
          name="workbench"
          layout="stacked"
          title="Owned in your repository."
          mutedTitle="Four working apps, zero lock-in."
          text="Switch apps and click every route to inspect real Angular 22 blocks running side by side."
        >
          <app-live-apps />
        </app-home-section>

        <app-home-section
          name="agent-work"
          layout="split"
          title="Give your agents Arc-NG."
          mutedTitle="Search, inspect, and install over MCP."
          text="Connect once and your coding agent reads the exact design rules, picks tested blocks, and writes clean source into your repo."
        >
          <div class="grid items-stretch gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
            <app-agent-session />
            <div class="flex min-w-0 flex-col gap-6">
              <app-mcp-orbit />
              <div class="site-bezel">
                <app-setup-panel />
              </div>
            </div>
          </div>
        </app-home-section>

        <app-home-section
          name="details"
          layout="split"
          title="The small details are done."
          mutedTitle="Spring motion that explains what changed."
          text="Nothing moves without a reason. Hover or focus any tile to replay the interaction."
        >
          <app-detail-tiles />
        </app-home-section>

        <app-home-section
          name="brand"
          layout="split"
          title="Make it look like yours."
          mutedTitle="Brand colour, corners, dark mode, and RTL."
          text="Set your primary hue and corner radius once. Every component follows automatically across light, dark, and right-to-left layouts."
        >
          <app-brand-playground />
        </app-home-section>

        <app-home-section
          name="faq"
          title="Questions"
          text="Installation, AI tooling, Angular versions, and Pro early access."
          [quiet]="true"
        >
          <a sectionAction routerLink="/docs" class="site-link text-sm font-medium text-foreground">Read the installation guide</a>
          <app-faq-list class="-mt-5" [entries]="faq" />
        </app-home-section>

        <section aria-labelledby="closing-cta" class="border-t border-border px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div class="site-bezel">
            <div class="site-aura-cobalt flex flex-col items-center rounded-xl border border-border bg-card px-6 py-14 text-center sm:px-10 lg:py-20">
              <h2 id="closing-cta" class="max-w-[20ch] text-headline font-semibold text-balance">
                <span class="text-foreground">Build your next Angular app</span>
                <span class="text-muted-foreground"> with taste.</span>
              </h2>
              <p class="mt-4 max-w-[48ch] text-base/7 text-muted-foreground">
                Start free with {{ counts.components }} MIT components and {{ counts.freeBlocks }} blocks, or request early access to Arc-NG Pro.
              </p>
              <div class="mt-7 flex flex-wrap justify-center gap-3">
                <a
                  routerLink="/blocks"
                  class="site-btn-cobalt inline-flex h-10 items-center justify-center rounded-lg px-5 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card pointer-coarse:min-h-11"
                >
                  Browse blocks
                </a>
                <a hlmBtn size="lg" variant="outline" class="px-5" routerLink="/pro">Explore Pro</a>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  `,
})
export class Landing {
  protected readonly counts = SITE_COUNTS;
  protected readonly faq = FAQ;
}
