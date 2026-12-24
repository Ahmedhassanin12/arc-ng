import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, resource, signal } from '@angular/core';
import { HlmTabsImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck } from '@ng-icons/lucide';
import { BlockPreview } from '../block-preview';
import { loadItemDetail } from '../generated/site/loaders';
import { CodeBlock } from '../shared/code-block';

interface AgentRequest {
  readonly label: string;
  readonly text: string;
  readonly query: string;
  readonly block: string;
  readonly reply: string;
}

/** The searches return these blocks first in the real MCP server. */
const REQUESTS: readonly AgentRequest[] = [
  {
    label: 'A sidebar',
    text: 'Give the app a sidebar with all our pages, and a badge for new customers.',
    query: 'sidebar menu',
    block: 'sidebar-nav',
    reply: 'Done. It folds to icons, and becomes a drawer on phones.',
  },
  {
    label: 'Pricing',
    text: 'People need to compare our plans and switch between monthly and yearly.',
    query: 'pricing plans',
    block: 'pricing-picker',
    reply: 'Done. Yearly is selected first, and the prices change in place.',
  },
  {
    label: 'Empty states',
    text: 'The lists look broken when there is nothing in them. Fix that.',
    query: 'empty state',
    block: 'empty-states',
    reply: 'Done. Each one says what happened and offers the next step.',
  },
];

const STEPS = 4;
const STEP_MS = 320;

/** What an agent does with a request: two calls to the MCP server, one command, and working code. */
@Component({
  selector: 'app-agent-session',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BlockPreview, CodeBlock, HlmTabsImports, NgIcon],
  providers: [provideIcons({ lucideCheck })],
  host: { class: 'relative block' },
  template: `
    <!-- The conversation lies over the edge of the app it works on. -->
    <div class="relative z-10 flex min-w-0 flex-col rounded-xl border border-border bg-popover shadow-dialog max-lg:mb-4 lg:absolute lg:start-0 lg:top-1/2 lg:w-104 lg:-translate-y-1/2">
      <fieldset class="flex flex-wrap items-center gap-1 border-b border-border p-3">
        <legend class="sr-only">Request to your agent</legend>
        @for (request of requests; track request.block) {
          <label
            class="flex cursor-pointer items-center rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors duration-(--duration-fast) hover:text-foreground has-checked:bg-accent has-checked:text-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring pointer-coarse:min-h-11"
          >
            <input type="radio" name="agent-request" class="sr-only" [checked]="request === selected()" (change)="choose(request)" />
            {{ request.label }}
          </label>
        }
      </fieldset>
      <div class="flex flex-1 flex-col gap-5 p-5 text-sm/6">
        <p class="ms-8 min-h-18 rounded-xl rounded-ee-sm bg-muted px-4 py-3">{{ selected().text }}</p>
        <!-- Lines keep their space while they wait their turn. -->
        <ol class="grid gap-4" aria-label="What the agent does">
          @for (line of lines(); track $index) {
            <li class="flex gap-3 transition-opacity duration-(--duration-base) ease-standard" [class.opacity-0]="step() <= $index">
              <ng-icon name="lucideCheck" class="mt-1 icon-4 shrink-0 icon-success" aria-hidden="true" />
              <span class="min-w-0">
                {{ line.action }}
                <code class="block font-mono text-muted-foreground wrap-anywhere">{{ line.detail }}</code>
              </span>
            </li>
          }
        </ol>
        <p class="min-h-12 transition-opacity duration-(--duration-base) ease-standard" [class.opacity-0]="step() < ${STEPS}">{{ selected().reply }}</p>
      </div>
    </div>

    <hlm-tabs tab="result" class="flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-background shadow-panel lg:ms-72" aria-live="polite" [attr.aria-busy]="step() < ${STEPS}">
      <div class="border-b border-border p-3 lg:ps-40">
        <hlm-tabs-list aria-label="What you get">
          <button hlmTabsTrigger="result" type="button">Result</button>
          <button hlmTabsTrigger="code" type="button">Code in your project</button>
        </hlm-tabs-list>
      </div>
      <div class="h-136 overflow-auto p-4 transition-opacity duration-(--duration-base) ease-standard sm:p-6 lg:h-116 lg:ps-40" tabindex="0" role="region" aria-label="What the agent made" [class.opacity-0]="step() < ${STEPS}">
        <div hlmTabsContent="result"><app-block-preview [slug]="shown().block" /></div>
        <div hlmTabsContent="code"><app-code-block [code]="code.value() ?? ''" language="ts" [label]="shown().block + '.example.ts'" /></div>
      </div>
    </hlm-tabs>
  `,
})
export class AgentSession {
  private readonly window = inject(DOCUMENT).defaultView;
  private timer: ReturnType<typeof setInterval> | undefined;

  protected readonly requests = REQUESTS;
  protected readonly selected = signal(REQUESTS[0]);
  protected readonly shown = signal(REQUESTS[0]);
  /** How many lines are visible. The result appears with the last one. */
  protected readonly step = signal(STEPS);
  protected readonly code = resource({
    params: () => this.shown().block,
    loader: async ({ params }) => (await loadItemDetail(params))?.usage ?? '',
  });

  protected readonly lines = computed(() => {
    const { query, block } = this.selected();
    return [
      { action: 'Searches the library', detail: `search_blocks("${query}")` },
      { action: 'Reads the best match and its rules', detail: `get_block("${block}")` },
      { action: 'Copies it into your app', detail: `npx arc-ng add ${block}` },
    ];
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  protected choose(request: AgentRequest): void {
    clearInterval(this.timer);
    this.selected.set(request);
    if (this.window?.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      this.shown.set(request);
      this.step.set(STEPS);
      return;
    }
    this.step.set(0);
    this.timer = setInterval(() => {
      // Swap the result while it is hidden.
      if (this.step() === STEPS - 2) this.shown.set(request);
      this.step.update((step) => step + 1);
      if (this.step() >= STEPS) clearInterval(this.timer);
    }, STEP_MS);
  }
}
