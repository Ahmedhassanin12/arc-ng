import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { HlmButtonImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBan, lucideChevronRight, lucideCircleCheck, lucideHand } from '@ng-icons/lucide';

const FINISHED = [
  { title: 'Find unpaid invoices', note: '12 invoices older than 30 days', time: '0.8 s', tool: 'invoices.search', sample: '{ "status": "unpaid", "older_than_days": 30 }' },
  { title: 'Look up billing contacts', note: '11 contacts found, 1 missing', time: '1.4 s', tool: 'contacts.lookup', sample: '{ "customers": 12, "role": "billing" }' },
  { title: 'Write the reminder', note: 'One friendly paragraph and a payment link', time: '3.1 s', tool: 'text.draft', sample: '{ "tone": "friendly", "language": "customer" }' },
];

/** Independently authored demo-only preview for the `agent-steps` docs page. No Pro source is used. */
@Component({
  selector: 'app-demo-agent-steps',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, NgIcon],
  providers: [provideIcons({ lucideBan, lucideChevronRight, lucideCircleCheck, lucideHand })],
  host: { class: 'block min-w-0' },
  template: `
    <section class="mx-auto max-w-2xl overflow-hidden rounded-xl border bg-card text-sm" aria-label="Demo agent steps">
      <header class="flex items-center gap-4 px-5 pt-4 pb-3">
        <div class="min-w-0 flex-1">
          <h2 class="truncate text-base font-semibold">Remind customers about unpaid invoices</h2>
          <p class="text-muted-foreground">{{ status() }}</p>
        </div>
        <span class="text-muted-foreground tabular-nums">{{ ended() }} of 4</span>
      </header>
      <div class="mx-5 flex gap-1" aria-hidden="true">
        @for (part of [1, 2, 3, 4]; track part) {
          <span class="h-1 flex-1 rounded-full transition-colors duration-(--duration-base)" [class]="part <= ended() ? 'bg-primary' : 'bg-accent'"></span>
        }
      </div>
      <ol class="px-5 py-3">
        @for (step of finished; track step.title) {
          <li class="relative flex gap-3 pb-1">
            <span class="absolute start-2 top-8 bottom-0 w-px bg-border" aria-hidden="true"></span>
            <ng-icon name="lucideCircleCheck" class="mt-2.5 size-4 shrink-0 text-success" aria-hidden="true" />
            <details class="group min-w-0 flex-1">
              <summary class="flex cursor-pointer list-none items-start gap-2 rounded-md py-2 outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span class="min-w-0 flex-1">
                  <span class="font-medium">{{ step.title }}</span>
                  <span class="block text-muted-foreground">Done: {{ step.note }}</span>
                </span>
                <span class="text-muted-foreground tabular-nums">{{ step.time }}</span>
                <ng-icon name="lucideChevronRight" class="mt-0.5 size-4 text-muted-foreground transition-transform duration-(--duration-fast) group-open:rotate-90" aria-hidden="true" />
              </summary>
              <div class="mb-2 rounded-lg border bg-background">
                <p class="border-b px-3 py-1.5 font-mono text-muted-foreground">{{ step.tool }}</p>
                <pre class="overflow-x-auto p-3" tabindex="0"><code>{{ step.sample }}</code></pre>
              </div>
            </details>
          </li>
        }
        <li class="flex min-h-36 gap-3 sm:min-h-32" aria-live="polite">
          <ng-icon [name]="mark().icon" class="mt-2.5 size-4 shrink-0" [class]="mark().tint" aria-hidden="true" />
          <div class="min-w-0 flex-1 py-2">
            <p class="font-medium">Send 11 reminder emails</p>
            <p class="text-muted-foreground">{{ mark().text }}</p>
            <div class="mt-3 flex flex-wrap items-center gap-2 rounded-lg border bg-background p-3">
              @if (answer() === 'open') {
                <p class="w-full sm:w-auto sm:flex-1">The agent waits for you.</p>
                <button hlmBtn size="sm" variant="outline" type="button" (click)="answer.set('no')">Do not allow</button>
                <button hlmBtn size="sm" type="button" (click)="answer.set('yes')">Allow</button>
              } @else {
                <p class="w-full sm:w-auto sm:flex-1">Try the other answer too.</p>
                <button hlmBtn size="sm" variant="outline" type="button" (click)="answer.set('open')">Ask again</button>
              }
            </div>
          </div>
        </li>
      </ol>
    </section>
  `,
})
export class DemoAgentSteps {
  protected readonly finished = FINISHED;
  protected readonly answer = signal<'open' | 'yes' | 'no'>('open');
  protected readonly ended = computed(() => (this.answer() === 'open' ? 3 : 4));
  protected readonly status = computed(() => (this.answer() === 'open' ? 'Waiting for your answer' : 'Finished in 5.3 seconds'));
  protected readonly mark = computed(() => {
    if (this.answer() === 'yes') return { icon: 'lucideCircleCheck', tint: 'text-success', text: 'Done: this demo sent nothing' };
    if (this.answer() === 'no') return { icon: 'lucideBan', tint: 'text-muted-foreground', text: 'Skipped: not allowed' };
    return { icon: 'lucideHand', tint: 'text-warning', text: 'Needs your approval' };
  });
}
