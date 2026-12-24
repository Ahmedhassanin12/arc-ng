import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBlocks, lucideBot, lucideCodeXml, lucideLanguages, lucideScale } from '@ng-icons/lucide';
import { AgentSession } from '../home/agent-session';
import { BrandPlayground } from '../home/brand-playground';
import { HomeSection } from '../home/home-section';
import { LiveScenes } from '../home/live-scenes';
import { ProPower } from '../home/pro-power';
import { FaqList, type FaqEntry } from '../shared/faq-list';
import { SetupPanel } from '../shared/setup-panel';
import { SITE_COUNTS } from '../site-data';

const { components, blocks, proBlocks, templates } = SITE_COUNTS;

const FACTS = [
  { icon: 'lucideBlocks', text: `${components} components, ${blocks} blocks` },
  { icon: 'lucideCodeXml', text: 'The code lives in your project' },
  { icon: 'lucideLanguages', text: 'Light, dark and right to left' },
  { icon: 'lucideBot', text: 'Works with Claude Code, Cursor and VS Code' },
  { icon: 'lucideScale', text: 'Free to start, MIT licence' },
] as const;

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
    answer: `A component is one small piece, such as a button or a select. A block is a finished part of an app made from components, such as a sign-in form, a chat or a settings page. There are ${components} components and ${blocks} blocks.`,
  },
  {
    question: 'What can I build with it?',
    answer:
      'Any web app people sign in to: a customer portal, a booking or finance app, an AI assistant, a CRM, an internal tool or a dashboard. There are no blocks for marketing pages or online shops yet.',
    link: { label: 'See all blocks', path: '/blocks' },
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
    FaqList,
    HlmButtonImports,
    HomeSection,
    LiveScenes,
    NgIcon,
    ProPower,
    RouterLink,
    SetupPanel,
  ],
  providers: [provideIcons({ lucideBlocks, lucideBot, lucideCodeXml, lucideLanguages, lucideScale })],
  template: `
    <section aria-labelledby="hero">
      <div class="site-container pt-14 pb-12 sm:pt-20 lg:pb-16">
        <div class="site-arrive mx-auto grid max-w-3xl justify-items-center text-center">
          <h1 id="hero" class="text-hero font-semibold text-balance">The hard parts of an Angular app, finished</h1>
          <p class="mt-6 max-w-[54ch] text-base/7 text-pretty text-muted-foreground">
            Boards, chat, tables, sign-in, files and pricing that already work. Add them to any web app with one command, and keep the code.
          </p>
          <div class="mt-8 flex flex-wrap justify-center gap-3">
            <a hlmBtn size="lg" class="px-4" routerLink="/blocks">Browse blocks</a>
            <a hlmBtn size="lg" variant="outline" class="px-4" routerLink="/components">See {{ counts.components }} free components</a>
          </div>
        </div>
        <app-live-scenes class="mt-12 lg:mt-16" />
      </div>
    </section>

    <div class="border-t border-border">
      <ul aria-label="In short" class="site-rise site-container grid grid-cols-2 gap-x-6 gap-y-3 py-5 text-sm lg:flex lg:justify-between">
        @for (fact of facts; track fact.text) {
          <li class="flex items-center gap-2.5">
            <ng-icon [name]="fact.icon" class="icon-4 shrink-0 icon-muted-foreground" aria-hidden="true" />
            {{ fact.text }}
          </li>
        }
      </ul>
    </div>

    <app-home-section
      name="agent-work"
      [raised]="true"
      title="Ask your agent, get a finished block"
      text="Your agent searches the library, reads the rules and adds the real code. Choose a request to see what it does."
    >
      <app-agent-session />
    </app-home-section>

    <app-home-section
      name="brand"
      title="A few lines make it look like your product"
      text="Set your brand colour and corner size once. Every component follows, in light and dark, in both reading directions."
    >
      <app-brand-playground />
    </app-home-section>

    <app-home-section
      name="pro"
      title="Pro gives you whole apps, not only parts"
      text="Open one, change the data and the colours, and you have a product to show. Every block inside it is yours to use anywhere."
      [raised]="true"
    >
      <app-pro-power />
    </app-home-section>

    <app-home-section
      name="start"
      title="Set it up in two commands"
      text="Add it to an app you already have. Your existing pages keep their look."
    >
      <app-setup-panel />
    </app-home-section>

    <app-home-section name="faq" title="Questions" text="What people ask before they start.">
      <app-faq-list [entries]="faq" />
    </app-home-section>
  `,
})
export class Landing {
  protected readonly counts = SITE_COUNTS;
  protected readonly facts = FACTS;
  protected readonly faq = FAQ;
}
