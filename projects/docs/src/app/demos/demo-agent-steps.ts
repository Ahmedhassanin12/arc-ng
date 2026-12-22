import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmButtonImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBan, lucideCircleCheck, lucideHand } from '@ng-icons/lucide';

const FINISHED = [
  { title: 'Find unpaid invoices', note: '12 invoices older than 30 days', time: '0.8 s', sample: '{ "status": "unpaid", "older_than_days": 30 }' },
  { title: 'Look up billing contacts', note: '11 contacts found, 1 missing', time: '1.4 s', sample: '{ "customers": 12, "role": "billing" }' },
];

/** Independently authored demo-only preview for the `agent-steps` docs page. No Pro source is used. */
@Component({
  selector: 'app-demo-agent-steps',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, NgIcon],
  providers: [provideIcons({ lucideBan, lucideCircleCheck, lucideHand })],
  host: { class: 'block min-w-0' },
  template: `
    <section class="mx-auto max-w-2xl rounded-lg border bg-card" aria-label="Demo agent steps">
      <h2 class="border-b px-4 py-3 text-sm font-semibold">Remind customers about unpaid invoices</h2>
      <ol class="divide-y text-sm">
        @for (step of finished; track step.title) {
          <li class="grid grid-cols-[1rem_minmax(0,1fr)_auto] gap-x-3 px-4 py-3">
            <ng-icon name="lucideCircleCheck" class="mt-0.5 size-4 text-success" aria-hidden="true" />
            <details>
              <summary class="rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span class="font-medium">{{ step.title }}</span>
                <span class="block text-muted-foreground">Done: {{ step.note }}</span>
              </summary>
              <pre class="mt-2 overflow-x-auto rounded-md border bg-background p-3" tabindex="0"><code>{{ step.sample }}</code></pre>
            </details>
            <span class="text-muted-foreground tabular-nums">{{ step.time }}</span>
          </li>
        }
        <li class="grid min-h-28 grid-cols-[1rem_minmax(0,1fr)] gap-x-3 px-4 py-3" aria-live="polite">
          @switch (answer()) {
            @case ('open') {
              <ng-icon name="lucideHand" class="mt-0.5 size-4 text-warning" aria-hidden="true" />
              <div>
                <p class="font-medium">Send 11 reminder emails</p>
                <p class="text-muted-foreground">Needs your approval</p>
                <div class="mt-3 flex gap-2">
                  <button hlmBtn size="sm" type="button" (click)="answer.set('yes')">Allow</button>
                  <button hlmBtn size="sm" variant="outline" type="button" (click)="answer.set('no')">Do not allow</button>
                </div>
              </div>
            }
            @default {
              <ng-icon
                [name]="answer() === 'yes' ? 'lucideCircleCheck' : 'lucideBan'"
                class="mt-0.5 size-4"
                [class]="answer() === 'yes' ? 'text-success' : 'text-muted-foreground'"
                aria-hidden="true"
              />
              <div>
                <p class="font-medium">Send 11 reminder emails</p>
                <p class="text-muted-foreground">{{ answer() === 'yes' ? 'Done: this demo sent nothing' : 'Skipped: not allowed' }}</p>
                <button hlmBtn size="sm" variant="outline" type="button" class="mt-3" (click)="answer.set('open')">Ask again</button>
              </div>
            }
          }
        </li>
      </ol>
    </section>
  `,
})
export class DemoAgentSteps {
  protected readonly finished = FINISHED;
  protected readonly answer = signal<'open' | 'yes' | 'no'>('open');
}
