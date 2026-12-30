import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck } from '@ng-icons/lucide';

interface AgentRequest {
  readonly label: string;
  readonly text: string;
  readonly query: string;
  readonly block: string;
  readonly reply: string;
  readonly link: string;
}

/** The searches return these blocks first in the real MCP server. */
const REQUESTS: readonly AgentRequest[] = [
  {
    label: 'A sidebar',
    text: 'Give the app a sidebar with all our pages, and a badge for new customers.',
    query: 'sidebar menu',
    block: 'sidebar-nav',
    reply: 'Done. It folds to icons, and becomes a drawer on phones.',
    link: 'See the sidebar',
  },
  {
    label: 'Pricing',
    text: 'People need to compare our plans and switch between monthly and yearly.',
    query: 'pricing plans',
    block: 'pricing-picker',
    reply: 'Done. Yearly is selected first, and the prices change in place.',
    link: 'See the pricing',
  },
  {
    label: 'Empty states',
    text: 'The lists look broken when there is nothing in them. Fix that.',
    query: 'empty state',
    block: 'empty-states',
    reply: 'Done. Each one says what happened and offers the next step.',
    link: 'See the empty states',
  },
];

const STEPS = 4;
const STEP_MS = 320;

/** What an agent does with a request: two calls to the MCP server, one command, and a finished block. */
@Component({
  selector: 'app-agent-session',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, NgIcon, RouterLink],
  providers: [provideIcons({ lucideCheck })],
  host: { class: 'site-bezel site-tile-hover flex h-full min-w-0 flex-col', '[attr.aria-busy]': 'working()' },
  template: `
    <div class="flex flex-1 flex-col overflow-hidden rounded-xl border border-border bg-card">
    <fieldset class="flex flex-wrap items-center gap-1 border-b border-border bg-muted/50 px-3 py-2.5 sm:px-4">
      <legend class="sr-only">Request to your agent</legend>
      @for (request of requests; track request.block) {
        <label
          class="flex h-8 cursor-pointer items-center rounded-md border border-transparent px-3 text-sm font-medium text-muted-foreground transition-colors duration-(--duration-fast) hover:bg-hover hover:text-foreground has-checked:border-(--site-cobalt-border) has-checked:bg-card has-checked:text-foreground has-checked:shadow-panel has-focus-visible:ring-2 has-focus-visible:ring-ring pointer-coarse:min-h-11"
        >
          <input type="radio" name="agent-request" class="sr-only" [checked]="request === selected()" (change)="choose(request)" />
          {{ request.label }}
        </label>
      }
      <code class="ms-auto hidden truncate font-mono text-xs text-muted-foreground xl:block">src/app/blocks/{{ selected().block }}/</code>
    </fieldset>
    <div class="flex flex-1 flex-col gap-6 p-5 text-base/7 sm:p-6">
      <p class="ms-6 min-h-24 content-center rounded-xl rounded-ee-sm bg-(--site-cobalt-soft) px-4 py-3 text-sm/6 text-foreground sm:ms-12 sm:min-h-18 sm:text-base/6">{{ selected().text }}</p>
      <!-- Lines keep their space while they wait their turn. -->
      <ol class="grid gap-4" aria-label="What the agent does">
        @for (line of lines(); track $index) {
          <li
            class="flex gap-3 transition-opacity duration-(--duration-base) ease-standard"
            [class.opacity-0]="step() <= $index"
            [attr.aria-hidden]="step() <= $index ? 'true' : null"
          >
            <ng-icon name="lucideCheck" class="mt-1 icon-5 shrink-0 icon-success" aria-hidden="true" />
            <span class="min-w-0 text-sm/6 sm:text-base/6">
              {{ line.action }}
              <code class="block font-mono text-sm/6 text-muted-foreground wrap-anywhere">{{ line.detail }}</code>
            </span>
          </li>
        }
      </ol>
      <div
        class="mt-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t border-border pt-5 transition-opacity duration-(--duration-base) ease-standard"
        [class.opacity-0]="working()"
        [attr.inert]="working() ? '' : null"
      >
        <p class="min-h-12 min-w-0 flex-1 basis-52 content-center text-sm/6 text-muted-foreground sm:text-base/6" aria-live="polite">{{ working() ? '' : selected().reply }}</p>
        <a hlmBtn variant="outline" [routerLink]="'/blocks/' + selected().block">{{ selected().link }}</a>
      </div>
    </div>
    </div>
  `,
})
export class AgentSession {
  private readonly window = inject(DOCUMENT).defaultView;
  private timer: ReturnType<typeof setInterval> | undefined;

  protected readonly requests = REQUESTS;
  protected readonly selected = signal(REQUESTS[0]);
  /** How many lines are visible. The reply appears with the last one. */
  protected readonly step = signal(STEPS);
  protected readonly working = computed(() => this.step() < STEPS);

  protected readonly lines = computed(() => {
    const { query, block } = this.selected();
    return [
      { action: 'Searches the library', detail: `search_blocks("${query}")` },
      { action: 'Reads the best match and its rules', detail: `get_block("${block}")` },
      { action: 'Copies it into your app', detail: `npx arc-ng add ${block}` },
    ];
  });

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    let observer: IntersectionObserver | undefined;
    // Plays the first request once, when people reach it.
    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined' || this.calm()) return;
      observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          if (this.timer === undefined) this.step.set(0);
          if (entry.intersectionRatio < 0.4) return;
          observer?.disconnect();
          if (this.timer === undefined) this.play();
        },
        { threshold: [0, 0.4] },
      );
      observer.observe(host);
    });
    inject(DestroyRef).onDestroy(() => {
      observer?.disconnect();
      clearInterval(this.timer);
    });
  }

  protected choose(request: AgentRequest): void {
    this.selected.set(request);
    this.play();
  }

  private calm(): boolean {
    return this.window?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  }

  private play(): void {
    clearInterval(this.timer);
    if (this.calm()) {
      this.step.set(STEPS);
      return;
    }
    this.step.set(0);
    this.timer = setInterval(() => {
      this.step.update((step) => step + 1);
      if (this.step() >= STEPS) clearInterval(this.timer);
    }, STEP_MS);
  }
}
