import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@arc-ng/ui';
import { ComponentPreview } from '../component-preview';
import { AgentDemo } from '../shared/agent-demo';
import { FaqList, type FaqEntry } from '../shared/faq-list';
import { InstallCommand } from '../shared/install-command';
import { PlanComparison } from '../shared/plan-comparison';
import { ProHighlights } from '../shared/pro-highlights';
import { SetupPanel } from '../shared/setup-panel';
import { SITE_COUNTS, findItem, itemPath } from '../site-data';

const { components, blocks, proBlocks, templates } = SITE_COUNTS;

const EVERYDAY = [
  { name: 'command', cell: 'sm:col-span-2 lg:row-span-2' },
  { name: 'dropdown-menu', cell: '' },
  { name: 'dialog', cell: '' },
  { name: 'select', cell: '' },
  { name: 'sonner', cell: '' },
  { name: 'tabs', cell: 'sm:col-span-2' },
  { name: 'date-picker', cell: '' },
  { name: 'switch', cell: '' },
  { name: 'slider', cell: 'sm:col-span-2 lg:col-span-4' },
].flatMap(({ name, cell }) => {
  const item = findItem(name);
  return item ? [{ item, cell }] : [];
});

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
    AgentDemo,
    ComponentPreview,
    FaqList,
    HlmButtonImports,
    InstallCommand,
    PlanComparison,
    ProHighlights,
    RouterLink,
    SetupPanel,
  ],
  template: `
    <div class="site-container grid gap-24 pt-12 pb-24 lg:gap-32 lg:pt-20 lg:pb-32">
      <section aria-labelledby="hero">
        <h1 id="hero" class="max-w-[18ch] text-display font-semibold text-balance">
          The Angular UI library your AI agents can build with
        </h1>
        <div class="mt-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <p class="max-w-[56ch] text-base/7 text-muted-foreground">
            {{ counts.components }} free components and {{ counts.blocks }} dashboard blocks for Angular 22. Add them yourself with
            one command, or let your agent find the right one.
          </p>
          <div class="flex flex-wrap gap-3">
            <a hlmBtn size="lg" class="px-4" routerLink="/components">Browse components</a>
            <a hlmBtn size="lg" variant="outline" class="px-4" routerLink="/pricing">Get Pro</a>
          </div>
        </div>
        <app-agent-demo class="mt-10" />
      </section>

      <section aria-labelledby="pro">
        <h2 id="pro" class="text-figure font-semibold">The parts of a dashboard that take weeks</h2>
        <p class="mt-2 mb-10 max-w-[60ch] text-base/7 text-muted-foreground">
          Tables, charts, boards and pickers, finished down to the empty states. These are simplified demos of six Pro blocks. Try them.
        </p>
        <app-pro-highlights />
        <p class="mt-10 text-base"><a routerLink="/pro" class="site-link">See everything in Pro</a></p>
      </section>

      <section aria-labelledby="everyday">
        <h2 id="everyday" class="text-figure font-semibold">Everyday pieces, free</h2>
        <p class="mt-2 mb-8 max-w-[60ch] text-base/7 text-muted-foreground">
          Nine of the {{ counts.components }} components, all working. They support the keyboard and screen readers from the start.
        </p>
        <ul class="grid overflow-hidden rounded-lg border bg-card sm:grid-cols-2 lg:grid-cols-4">
          @for (piece of everyday; track piece.item.name) {
            <li class="-me-px -mb-px flex min-w-0 flex-col border-e border-b" [class]="piece.cell">
              <h3 class="px-5 pt-4 text-sm font-medium">
                <a [routerLink]="path(piece.item)" class="site-link">{{ piece.item.title }}</a>
              </h3>
              <div class="flex min-h-36 flex-1 items-center justify-center p-5">
                <app-component-preview [name]="piece.item.name" />
              </div>
            </li>
          }
        </ul>
      </section>

      <section aria-labelledby="setup">
        <h2 id="setup" class="mb-8 text-figure font-semibold">From your terminal or from your agent</h2>
        <app-setup-panel />
      </section>

      <section aria-labelledby="compare" class="grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <div>
          <h2 id="compare" class="text-figure font-semibold">Free and Pro</h2>
          <p class="mt-2 max-w-[60ch] text-base/7 text-muted-foreground">
            {{ counts.components }} components and {{ counts.freeBlocks }} blocks are free for good. Pro adds the bigger blocks and the
            templates.
          </p>
          <a hlmBtn variant="outline" class="mt-6" routerLink="/pricing">See prices</a>
        </div>
        <app-plan-comparison />
      </section>

      <section aria-labelledby="faq" class="grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <h2 id="faq" class="text-figure font-semibold">Questions</h2>
        <app-faq-list [entries]="faq" />
      </section>

      <section aria-labelledby="start" class="border-t pt-16">
        <h2 id="start" class="text-display font-semibold">Start with one component</h2>
        <p class="mt-3 max-w-[56ch] text-base/7 text-muted-foreground">Add a button to an app you already have. If it fits, keep going.</p>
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
  protected readonly everyday = EVERYDAY;
  protected readonly faq = FAQ;
  protected readonly path = itemPath;
}
