import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@arc-ng/ui';
import { AgentSession } from '../home/agent-session';
import { BrandPlayground } from '../home/brand-playground';
import { BuildDemo } from '../home/build-demo';
import { FreeAndPro } from '../home/free-and-pro';
import { LiveScenes } from '../home/live-scenes';
import { Reveal } from '../home/reveal';
import { FaqList, type FaqEntry } from '../shared/faq-list';
import { InstallCommand } from '../shared/install-command';
import { SetupPanel } from '../shared/setup-panel';
import { SITE_COUNTS } from '../site-data';

const { components, blocks, proBlocks, templates } = SITE_COUNTS;

const FAQ: readonly FaqEntry[] = [
  {
    question: 'How do I add a component to my app?',
    answer:
      'Run npx arc-ng init once, then npx arc-ng add with the name of the component or block. The code is copied into your project, along with anything it depends on.',
    link: { label: 'Installation guide', path: '/docs' },
  },
  {
    question: 'How do I use it with AI tools?',
    answer:
      'Connect the MCP server to Claude Code, Cursor or VS Code. Your agent can then search the blocks, read their code and follow our design rules. Every page here also has a plain Markdown version.',
    link: { label: 'AI docs', path: '/docs/ai' },
  },
  {
    question: 'What does Pro include?',
    answer: `The ${proBlocks} Pro blocks, such as the data table, charts and kanban board, and ${templates} full-page templates. You pay once and later updates are included.`,
    link: { label: 'Compare the plans', path: '/pricing' },
  },
  {
    question: 'Can I change how it looks?',
    answer:
      'Yes. Colours, radius, shadows and motion are CSS variables in one file. Three of them set your brand colour everywhere. For anything else, edit the code, since it is in your project.',
    link: { label: 'Change the look', path: '/docs' },
  },
  {
    question: 'What is the difference between components and blocks?',
    answer: `A component is one small piece, such as a button or a select. A block is a finished part of a dashboard made from components, such as a sidebar or a settings page. There are ${components} components and ${blocks} blocks.`,
  },
  {
    question: 'Does it respect reduced motion?',
    answer: "Yes. When someone's system asks for reduced motion, animations and transitions finish at once. You do not need to set anything up.",
  },
  {
    question: 'Which Angular versions does it support?',
    answer: 'Angular 22 and later, with Tailwind CSS 4. Components are standalone and use signals.',
  },
];

@Component({
  selector: 'app-landing',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AgentSession,
    BrandPlayground,
    BuildDemo,
    FaqList,
    FreeAndPro,
    HlmButtonImports,
    InstallCommand,
    LiveScenes,
    Reveal,
    RouterLink,
    SetupPanel,
  ],
  template: `
    <div class="site-container grid grid-cols-[minmax(0,1fr)] gap-24 pt-12 pb-24 lg:gap-32 lg:pt-20 lg:pb-32">
      <section aria-labelledby="hero">
        <div class="grid items-end gap-x-12 gap-y-6 lg:grid-cols-[1.7fr_1fr]">
          <h1 id="hero" class="text-hero font-semibold text-balance">Angular dashboards, built block by block</h1>
          <div>
            <p class="max-w-[52ch] text-base/7 text-muted-foreground">
              {{ counts.components }} free components and {{ counts.blocks }} dashboard blocks for Angular 22. Add them with one command, or
              let your AI agent do it. The code is yours.
            </p>
            <div class="mt-6 flex flex-wrap gap-3">
              <a hlmBtn size="lg" class="px-4" routerLink="/components">Browse components</a>
              <a hlmBtn size="lg" variant="outline" class="px-4" routerLink="/pro">See Pro</a>
            </div>
          </div>
        </div>
        <app-build-demo class="mt-12" />
        <div class="mt-8 flex flex-wrap items-baseline gap-x-8 gap-y-2 text-base">
          <h2 class="text-muted-foreground">Works with</h2>
          <ul class="flex flex-wrap gap-x-8 gap-y-2 font-medium">
            @for (tool of tools; track tool) {
              <li>{{ tool }}</li>
            }
          </ul>
        </div>
      </section>

      <section aria-labelledby="scenes" appReveal>
        <h2 id="scenes" class="max-w-[20ch] text-headline font-semibold text-balance">Use the parts that take weeks to build</h2>
        <p class="mt-4 mb-10 max-w-[60ch] text-base/7 text-muted-foreground">
          Everything here works. Drag, type and answer as your customers would. The Pro ones are simplified demos.
        </p>
        <app-live-scenes />
      </section>

      <section aria-labelledby="brand" appReveal>
        <h2 id="brand" class="max-w-[20ch] text-headline font-semibold text-balance">A few lines make it look like your product</h2>
        <p class="mt-4 mb-10 max-w-[60ch] text-base/7 text-muted-foreground">
          Set your brand colour and corner size once. Every component follows, in light and dark, in both reading directions.
        </p>
        <app-brand-playground />
      </section>

      <section aria-labelledby="agent-work" appReveal>
        <h2 id="agent-work" class="max-w-[20ch] text-headline font-semibold text-balance">Ask your agent, get a finished block</h2>
        <p class="mt-4 mb-10 max-w-[60ch] text-base/7 text-muted-foreground">
          Your agent searches the library, reads the rules and adds the real code. Choose a request to see what it does.
        </p>
        <app-agent-session />
        <app-setup-panel class="mt-16" />
      </section>

      <section aria-labelledby="compare" appReveal>
        <div class="mb-10 flex flex-wrap items-end justify-between gap-6">
          <h2 id="compare" class="max-w-[20ch] text-headline font-semibold text-balance">Start free, add the big pieces later</h2>
          <a routerLink="/pricing" class="site-link text-base">Compare the plans</a>
        </div>
        <app-free-and-pro />
      </section>

      <section aria-labelledby="faq" class="grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16" appReveal>
        <h2 id="faq" class="text-headline font-semibold">Questions</h2>
        <app-faq-list [entries]="faq" />
      </section>

      <section aria-labelledby="start" class="border-t border-border pt-16" appReveal>
        <h2 id="start" class="text-headline font-semibold">Start with one component</h2>
        <p class="mt-4 max-w-[56ch] text-base/7 text-muted-foreground">Add a button to an app you already have. If it fits, keep going.</p>
        <div class="mt-6 flex flex-wrap items-center gap-3">
          <app-install-command command="npx arc-ng add button" />
          <a hlmBtn variant="outline" routerLink="/components">Browse components</a>
        </div>
      </section>
    </div>
  `,
})
export class Landing {
  protected readonly counts = SITE_COUNTS;
  protected readonly tools = ['Angular', 'Tailwind CSS', 'Claude Code', 'Cursor', 'VS Code'];
  protected readonly faq = FAQ;
}
