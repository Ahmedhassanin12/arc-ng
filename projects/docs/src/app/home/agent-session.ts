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
  host: { class: 'block min-w-0 rounded-xl border border-border bg-card shadow-dialog', '[attr.aria-busy]': 'working()' },
  template: `
    <fieldset class="flex flex-wrap items-center gap-1 border-b border-border p-3 sm:px-4">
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
    <div class="grid gap-6 p-5 text-base/7 sm:p-8" aria-live="polite">
      <p class="ms-8 min-h-27 content-center rounded-xl rounded-ee-sm bg-accent px-4 py-3 sm:ms-16 sm:min-h-20">{{ selected().text }}</p>
      <!-- Lines keep their space while they wait their turn. -->
      <ol class="grid gap-5" aria-label="What the agent does">
        @for (line of lines(); track $index) {
          <li class="flex gap-3 transition-opacity duration-(--duration-base) ease-standard" [class.opacity-0]="step() <= $index">
            <ng-icon name="lucideCheck" class="mt-1 icon-5 shrink-0 icon-success" aria-hidden="true" />
            <span class="min-w-0">
              {{ line.action }}
              <code class="block font-mono text-sm/6 text-muted-foreground wrap-anywhere">{{ line.detail }}</code>
            </span>
          </li>
        }
      </ol>
      <div
        class="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t border-border pt-6 transition-opacity duration-(--duration-base) ease-standard"
        [class.opacity-0]="working()"
        [attr.inert]="working() ? '' : null"
      >
        <p class="min-h-14 min-w-0 flex-1 basis-56 content-center">{{ selected().reply }}</p>
        <a hlmBtn variant="outline" [routerLink]="'/blocks/' + selected().block">{{ selected().link }}</a>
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
