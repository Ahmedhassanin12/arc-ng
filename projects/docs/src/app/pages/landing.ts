import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@arc-ng/ui';
import { AgentSession } from '../home/agent-session';
import { BrandPlayground } from '../home/brand-playground';
import { DetailTiles } from '../home/detail-tiles';
import { HomeSection } from '../home/home-section';
import { LibraryStages } from '../home/library-stages';
import { LiveApps } from '../home/live-apps';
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
    answer: `Arc-NG Pro is currently in development and not yet on sale. It contains ${proBlocks} private blocks (such as the data table, charts, kanban board, date range picker, and AI chat blocks) and ${templates} full-page templates. You can try simplified demos on this site and request early access.`,
    link: { label: 'Explore Pro and early access', path: '/pro' },
  },
];

@Component({
  selector: 'app-landing',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AgentSession, BrandPlayground, DetailTiles, FaqList, HlmButtonImports, HomeSection, LibraryStages, LiveApps, RouterLink, SetupPanel],
  template: `
    <section aria-labelledby="hero" class="site-glow">
      <div class="site-container pt-10 pb-16 sm:pt-14 lg:pb-24">
        <div class="site-arrive grid items-end gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <h1 id="hero" class="max-w-[19ch] text-hero font-semibold text-balance">The hard parts of an Angular app, finished</h1>
          <div class="lg:pb-1.5">
            <p class="max-w-[44ch] text-base/7 text-pretty text-muted-foreground">
              Real parts for real apps. Add them with one command, and keep the code.
            </p>
            <div class="mt-5 flex flex-wrap gap-3">
              <a hlmBtn size="lg" class="px-4" routerLink="/blocks">Browse blocks</a>
              <a hlmBtn size="lg" variant="outline" class="px-4" routerLink="/components">{{ counts.components }} free components</a>
            </div>
          </div>
        </div>
        <app-live-apps class="mt-8 lg:mt-10" />
      </div>
    </section>

    <div class="pt-4">
      <app-home-section
        name="library"
        title="Take one part, or a whole app"
        text="Everything shares one theme, so what you add today matches what you add next month."
      >
        @defer (on viewport; hydrate on viewport) {
          <app-library-stages />
        } @placeholder {
          <div class="h-392"></div>
        }
      </app-home-section>

      <app-home-section
        name="agent-work"
        title="Ask your agent. Get reusable code."
        text="Instead of regenerating one-off markup on every prompt, your agent searches tested Angular 22 blocks, reads the design rules over MCP, and installs predictable code into your app."
      >
        <div class="site-arcs site-tone-indigo rounded-xl px-4 py-10 sm:px-8 lg:py-20">
          <app-agent-session class="site-float mx-auto max-w-2xl" />
        </div>
      </app-home-section>

      <app-home-section
        name="details"
        title="The small details are done"
        text="Things move only to show what changed. Point at a picture to play it again."
      >
        @defer (on viewport; hydrate on viewport) {
          <app-detail-tiles />
        } @placeholder {
          <div class="h-192"></div>
        }
      </app-home-section>

      <app-home-section
        name="brand"
        title="Make it look like yours"
        text="Set your brand colour and corner size once. Every component follows, in light and dark, in both reading directions."
      >
        <app-brand-playground />
      </app-home-section>
    </div>

    <app-home-section name="start" title="Set it up in two commands" text="It works in an app you already have." [quiet]="true">
      <app-setup-panel />
    </app-home-section>

    <app-home-section name="faq" title="Questions" [quiet]="true">
      <app-faq-list class="-mt-5" [entries]="faq" />
    </app-home-section>
  `,
})
export class Landing {
  protected readonly counts = SITE_COUNTS;
  protected readonly faq = FAQ;
}
