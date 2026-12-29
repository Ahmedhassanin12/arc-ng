import { ChangeDetectionStrategy, Component, computed, input, model, output, signal } from '@angular/core';
import { HlmButtonImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBan, lucideChevronRight, lucideCircle, lucideCircleAlert, lucideCircleCheck, lucideHand, lucideLoaderCircle } from '@ng-icons/lucide';

export interface AgentStep {
  readonly id: string;
  readonly title: string;
  readonly status: 'waiting' | 'running' | 'approval' | 'done' | 'failed' | 'skipped';
  readonly summary?: string;
  readonly tool?: string;
  readonly input?: string;
  readonly output?: string;
  readonly durationMs?: number;
  readonly approveLabel?: string;
  readonly rejectLabel?: string;
}

const LOOKS: Readonly<Record<AgentStep['status'], { readonly icon: string; readonly tint: string; readonly word: string }>> = {
  waiting: { icon: 'lucideCircle', tint: 'icon-muted-foreground', word: 'Not started' },
  running: { icon: 'lucideLoaderCircle', tint: 'animate-spin motion-reduce:animate-none', word: 'Working' },
  approval: { icon: 'lucideHand', tint: 'icon-warning', word: 'Needs your approval' },
  done: { icon: 'lucideCircleCheck', tint: 'icon-success', word: 'Done' },
  failed: { icon: 'lucideCircleAlert', tint: 'icon-danger', word: 'Failed' },
  skipped: { icon: 'lucideBan', tint: 'icon-muted-foreground', word: 'Skipped' },
};
const seconds = (ms: number) => (ms / 1000).toFixed(1);

/** Independently authored demo-only preview for the `agent-steps` docs page. No Pro source is used. */
@Component({
  selector: 'app-demo-agent-steps',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, NgIcon],
  providers: [
    provideIcons({ lucideBan, lucideChevronRight, lucideCircle, lucideCircleAlert, lucideCircleCheck, lucideHand, lucideLoaderCircle }),
  ],
  host: { class: 'block min-w-0' },
  template: `
    @if (steps().length) {
      <section class="text-sm" [class]="bare() ? 'border-s-2 border-border' : 'overflow-hidden rounded-lg border border-border bg-card shadow-panel'" aria-label="Steps of the assistant">
        @if (!bare()) {
        <button
          type="button"
          class="flex w-full cursor-pointer items-center gap-3 px-4 pt-3 pb-3 text-start outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring disabled:cursor-default pointer-coarse:min-h-11"
          [attr.aria-expanded]="open()"
          [disabled]="asks()"
          (click)="expanded.set(!expanded())"
        >
          <span class="min-w-0 flex-1 truncate font-medium" role="status">{{ headline() }}</span>
          <span class="text-muted-foreground tabular-nums">{{ ended() }} of {{ steps().length }}</span>
          <ng-icon name="lucideChevronRight" class="icon-4 icon-muted-foreground transition-transform duration-(--duration-fast)" [class]="open() ? 'rotate-90' : 'rtl:rotate-180'" aria-hidden="true" />
        </button>
        <div class="mx-4 mb-3 flex gap-1" aria-hidden="true">
          @for (step of steps(); track step.id; let i = $index) {
            <span class="h-1 flex-1 rounded-full transition-colors duration-(--duration-base)" [class]="i < ended() ? 'bg-primary' : 'bg-accent'"></span>
          }
        </div>
        }
        @if (bare() || open()) {
          <ol class="px-4 pb-2">
            @for (step of steps(); track step.id; let last = $last) {
              @let look = looks[step.status];
              <li class="relative flex gap-3 pb-1">
                @if (!last && !bare()) {
                  <span class="absolute start-2 top-8 bottom-0 w-px bg-border" aria-hidden="true"></span>
                }
                <ng-icon [name]="look.icon" class="mt-2.5 icon-4 shrink-0" [class]="look.tint" aria-hidden="true" />
                <div class="min-w-0 flex-1">
                  @if (step.input || step.output) {
                    <details class="group" [open]="step.status === 'approval' || asked.has(step.id)">
                      <summary class="flex cursor-pointer list-none items-start gap-2 rounded-md py-2 outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        <span class="min-w-0 flex-1">
                          <span class="font-medium">{{ step.title }}</span>
                          <span class="block text-muted-foreground">{{ about(step) }}</span>
                        </span>
                        @if (step.durationMs; as ms) {
                          <span class="text-muted-foreground tabular-nums">{{ time(ms) }} s</span>
                        }
                        <ng-icon name="lucideChevronRight" class="mt-0.5 icon-4 icon-muted-foreground transition-transform duration-(--duration-fast) rtl:rotate-180 group-open:rotate-90 group-open:rtl:rotate-90" aria-hidden="true" />
                      </summary>
                      <div class="mb-2 divide-y divide-border rounded-md border border-border bg-background" dir="ltr">
                        <p class="px-3 py-1.5 font-mono text-muted-foreground">{{ step.tool }}</p>
                        @for (part of [step.input, step.output]; track $index) {
                          @if (part) {
                            <pre class="max-h-48 overflow-auto p-3 wrap-break-word whitespace-pre-wrap" tabindex="0"><code>{{ part }}</code></pre>
                          }
                        }
                      </div>
                    </details>
                  } @else {
                    <div class="flex items-start gap-2 py-2">
                      <p class="min-w-0 flex-1">
                        <span class="font-medium">{{ step.title }}</span>
                        <span class="block text-muted-foreground">{{ about(step) }}</span>
                      </p>
                      @if (step.durationMs; as ms) {
                        <span class="text-muted-foreground tabular-nums">{{ time(ms) }} s</span>
                      }
                    </div>
                  }
                  @if (step.status === 'approval') {
                    <div class="mb-2 flex flex-wrap items-center gap-2" [class]="bare() ? '' : 'rounded-md border border-border bg-background p-3'">
                      @if (!bare()) {
                        <p class="w-full sm:w-auto sm:flex-1">The assistant waits for you.</p>
                      }
                      <button hlmBtn size="sm" variant="outline" type="button" (click)="reply(step, false)">{{ step.rejectLabel || 'Do not allow' }}</button>
                      <button hlmBtn size="sm" type="button" class="bg-ai text-ai-foreground hover:bg-ai/90" (click)="reply(step, true)">{{ step.approveLabel || 'Allow' }}</button>
                    </div>
                  } @else if (step.status === 'failed' && canRetry()) {
                    <button hlmBtn size="sm" variant="outline" type="button" class="mb-2" (click)="retry.emit(step)">Try again</button>
                  }
                </div>
              </li>
            }
          </ol>
        }
      </section>
    } @else if (emptyLabel()) {
      <p class="text-center text-sm text-muted-foreground">{{ emptyLabel() }}</p>
    }
  `,
})
export class DemoAgentSteps {
  /** Steps in the order they run. */
  readonly steps = input.required<readonly AgentStep[]>();
  /** 'plain' is a bare list for inside a chat. */
  readonly appearance = input<'card' | 'plain'>('card');
  /** Shows "Try again" on failed steps. */
  readonly canRetry = input(true);
  /** Text shown when there are no steps. */
  readonly emptyLabel = input('');
  /** Whether the list is open. It is always open while approval is needed, and stays open after the answer. */
  readonly expanded = model(false);

  /** Emits the step the user allows. */
  readonly approve = output<AgentStep>();
  /** Emits the step the user does not allow. */
  readonly reject = output<AgentStep>();
  /** Emits the failed step to run again. */
  readonly retry = output<AgentStep>();

  protected readonly bare = computed(() => this.appearance() === 'plain');
  protected readonly looks = LOOKS;
  /** Steps that were answered here. What they send stays in view. */
  protected readonly asked = new Set<string>();
  protected readonly time = seconds;
  protected readonly asks = computed(() => this.steps().some((step) => step.status === 'approval'));
  protected readonly open = computed(() => this.expanded() || this.asks());
  protected readonly ended = computed(() => this.steps().filter((step) => ['done', 'failed', 'skipped'].includes(step.status)).length);
  protected readonly headline = computed(() => {
    const steps = this.steps();
    const current = steps.find((step) => ['approval', 'running', 'failed'].includes(step.status));
    if (current?.status === 'running') return current.title;
    if (current) return current.status === 'failed' ? 'Stopped at a failed step' : 'Waiting for your answer';
    return `Finished in ${seconds(steps.reduce((sum, step) => sum + (step.durationMs ?? 0), 0))} seconds`;
  });

  protected reply(step: AgentStep, allowed: boolean): void {
    this.asked.add(step.id);
    this.expanded.set(true);
    (allowed ? this.approve : this.reject).emit(step);
  }

  protected about(step: AgentStep): string {
    const word = LOOKS[step.status].word;
    return step.summary ? `${word}: ${step.summary}` : word;
  }
}

const REMINDER_RUN: readonly AgentStep[] = [
  { id: 'find', title: 'Find unpaid invoices', status: 'done', summary: '12 invoices older than 30 days', durationMs: 800, tool: 'invoices.search', input: '{ "status": "unpaid", "older_than_days": 30 }' },
  { id: 'contacts', title: 'Look up billing contacts', status: 'done', summary: '11 contacts found, 1 missing', durationMs: 1400, tool: 'contacts.lookup', input: '{ "customers": 12, "role": "billing" }' },
  { id: 'write', title: 'Write the reminder', status: 'done', summary: 'one friendly paragraph and a payment link', durationMs: 3100, tool: 'text.draft', input: '{ "tone": "friendly", "language": "customer" }' },
  { id: 'send', title: 'Send 11 reminder emails', status: 'approval', tool: 'email.send', input: '{ "to": 11, "subject": "Your invoice is still open" }' },
];

/** The steps with a scripted run that asks before it sends anything. */
@Component({
  selector: 'app-demo-reminder-run',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoAgentSteps, HlmButtonImports],
  host: { class: 'mx-auto block max-w-2xl min-w-0' },
  template: `
    <div class="min-h-144 sm:min-h-128">
      <app-demo-agent-steps [steps]="steps()" [expanded]="true" (approve)="answer('done', 'this demo sent nothing')" (reject)="answer('skipped', 'not allowed')" />
      <div class="mt-3" data-demo-only>
        <button hlmBtn variant="outline" size="sm" type="button" [class.invisible]="!answered()" (click)="steps.set(run)">Ask again</button>
      </div>
    </div>
  `,
})
export class DemoReminderRun {
  protected readonly run = REMINDER_RUN;
  protected readonly steps = signal(REMINDER_RUN);
  protected readonly answered = computed(() => this.steps() !== REMINDER_RUN);

  protected answer(status: 'done' | 'skipped', summary: string): void {
    this.steps.set(REMINDER_RUN.map((step) => (step.id === 'send' ? { ...step, status, summary } : step)));
  }
}
