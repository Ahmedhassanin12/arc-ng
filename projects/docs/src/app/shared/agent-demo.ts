import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck } from '@ng-icons/lucide';
import { BlockPreview } from '../block-preview';

interface AgentRequest {
  readonly text: string;
  readonly query: string;
  readonly block: string;
}

/** The searches return these blocks first in the real MCP server. */
const REQUESTS: readonly AgentRequest[] = [
  { text: 'Add key figures with a period switch', query: 'key figures', block: 'stats-overview' },
  { text: 'Show what the team did recently', query: 'activity feed', block: 'activity-feed' },
  { text: 'Give the app a sidebar', query: 'sidebar menu', block: 'sidebar-nav' },
];

const STEPS = 3;
const STEP_MS = 260;

/**
 * Pick a request and see what an agent does with it: two calls to the MCP server,
 * then the block, live.
 */
@Component({
  selector: 'app-agent-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BlockPreview, NgIcon],
  providers: [provideIcons({ lucideCheck })],
  host: { class: 'grid overflow-hidden rounded-lg border lg:grid-cols-[21rem_minmax(0,1fr)]' },
  template: `
    <div class="flex min-w-0 flex-col border-b bg-card lg:border-e lg:border-b-0">
      <fieldset class="p-5">
        <legend class="float-start pb-3 text-sm font-medium">Ask your agent</legend>
        <div class="clear-both grid gap-2">
          @for (request of requests; track request.block) {
            <label
              class="flex items-center gap-3 rounded-md border border-outline px-3 py-2 text-sm/6 transition-colors duration-(--duration-fast) hover:bg-muted has-checked:border-primary has-focus-visible:ring-2 has-focus-visible:ring-ring pointer-coarse:min-h-11"
            >
              <input
                type="radio"
                name="agent-request"
                class="size-4 shrink-0 accent-primary outline-none"
                [checked]="request === selected()"
                (change)="choose(request)"
              />
              {{ request.text }}
            </label>
          }
        </div>
      </fieldset>
      <!-- Lines keep their space while they wait their turn. -->
      <ol class="grid gap-3 border-t p-5 text-sm/6" aria-label="What the agent does">
        @for (line of lines(); track $index) {
          <li
            class="flex gap-2 transition-opacity duration-(--duration-base) ease-out"
            [class.opacity-0]="step() <= $index"
          >
            <ng-icon name="lucideCheck" class="mt-1 size-4 shrink-0 text-success" aria-hidden="true" />
            <span class="min-w-0">
              {{ line.action }}
              <code class="block text-muted-foreground wrap-anywhere">{{ line.detail }}</code>
            </span>
          </li>
        }
      </ol>
    </div>

    <div class="grid min-h-184 min-w-0 content-start bg-background p-4 sm:min-h-124 sm:p-6 lg:min-h-136" aria-live="polite" [attr.aria-busy]="step() < ${STEPS}">
      <div
        class="min-w-0 transition-opacity duration-(--duration-base) ease-out"
        [class.opacity-0]="step() < ${STEPS}"
      >
        <app-block-preview [slug]="shown().block" />
      </div>
    </div>
  `,
})
export class AgentDemo {
  private readonly window = inject(DOCUMENT).defaultView;
  private timer: ReturnType<typeof setInterval> | undefined;

  protected readonly requests = REQUESTS;
  protected readonly selected = signal(REQUESTS[0]);
  protected readonly shown = signal(REQUESTS[0]);
  /** How many lines are visible. The block appears with the last one. */
  protected readonly step = signal(STEPS);

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  protected lines(): readonly { readonly action: string; readonly detail: string }[] {
    const { query, block } = this.selected();
    return [
      { action: 'Searches the blocks', detail: `search_blocks("${query}")` },
      { action: 'Reads the best match', detail: `get_block("${block}")` },
      { action: 'Adds it to your app', detail: `npx arc-ng add ${block}` },
    ];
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
      // Swap the block while it is hidden.
      if (this.step() === STEPS - 2) this.shown.set(request);
      this.step.update((step) => step + 1);
      if (this.step() >= STEPS) clearInterval(this.timer);
    }, STEP_MS);
  }
}
