import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { ArcMessageList, ArcPromptInput, type ListMessage } from '@arc-ng/blocks';
import { ArcCopyButton, HlmButtonImports } from '@arc-ng/ui';

const REPLY =
  'Revenue is up 12.6% this month. Most of it comes from 14 workspaces that moved to the Growth plan after the new reports shipped.\n\nThis query lists them:';
const SQL = `select workspace, upgraded_at, mrr_change
from plan_changes
where new_plan = 'growth'
  and upgraded_at >= '2026-12-01'
order by mrr_change desc;`;
const CLOSING = 'Do you want the same list for November?';

const START: readonly ListMessage[] = [
  { id: 'q0', role: 'user', text: 'Why did revenue go up this month?' },
  { id: 'a0', role: 'assistant', text: `${REPLY}\u0000${SQL}\u0000${CLOSING}` },
];

/**
 * Independently authored demo-only preview for the `chat-panel` docs page, made from the
 * free message list and prompt input. Replies are scripted. No Pro source is used.
 */
@Component({
  selector: 'app-demo-chat-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCopyButton, ArcMessageList, ArcPromptInput, HlmButtonImports],
  host: { class: 'block min-w-0' },
  template: `
    <section class="flex h-160 flex-col rounded-lg border bg-card" aria-label="Demo chat">
      <header class="flex items-center justify-between gap-4 border-b px-4 py-3">
        <div>
          <h2 class="text-sm font-semibold">Ask your data</h2>
          <p class="text-sm text-muted-foreground">Demo with one scripted reply</p>
        </div>
        <button hlmBtn variant="outline" size="sm" type="button" (click)="reset()">New chat</button>
      </header>
      <arc-message-list class="flex-1" [messages]="talk()" [pending]="thinking()">
        <ng-template let-message>
          @let parts = split(message.text);
          <p class="text-base/7 whitespace-pre-wrap">{{ parts[0] }}</p>
          @if (parts[1]) {
            <div class="mt-3 rounded-md border bg-background">
              <div class="flex items-center justify-between border-b ps-3 pe-1 text-sm text-muted-foreground">
                sql <arc-copy-button [value]="parts[1]" variant="ghost" ariaLabel="Copy the query" />
              </div>
              <pre class="overflow-x-auto p-3 text-sm/6" tabindex="0"><code>{{ parts[1] }}</code></pre>
            </div>
          }
          @if (parts[2]) {
            <p class="mt-3 text-base/7">{{ parts[2] }}</p>
          }
        </ng-template>
      </arc-message-list>
      <div class="border-t p-3">
        <arc-prompt-input
          placeholder="Ask about revenue"
          [allowAttachments]="false"
          [status]="answering() ? 'streaming' : 'ready'"
          (send)="ask($event.text)"
          (stop)="finish()"
        />
      </div>
    </section>
  `,
})
export class DemoChatPanel {
  private timer: ReturnType<typeof setInterval> | undefined;
  private count = 0;
  protected readonly talk = signal(START);
  protected readonly thinking = signal(false);
  protected readonly answering = computed(() => this.thinking() || this.talk().at(-1)?.status === 'streaming');

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  /** Text, query and closing question of the scripted reply. */
  protected split(text: string): readonly string[] {
    return text.split('\u0000');
  }

  protected ask(text: string): void {
    const id = `${++this.count}`;
    const words = START[1].text.split(/(?<=[\s\u0000])/);
    let shown = -8;
    this.talk.update((talk) => [...talk, { id: `q${id}`, role: 'user', text }]);
    this.thinking.set(true);
    clearInterval(this.timer);
    this.timer = setInterval(() => {
      shown += 1;
      if (shown < 1) return;
      this.thinking.set(false);
      const done = shown >= words.length;
      const reply: ListMessage = {
        id: `a${id}`,
        role: 'assistant',
        text: words.slice(0, shown).join(''),
        status: done ? 'complete' : 'streaming',
      };
      this.talk.update((talk) => [...talk.filter((message) => message.id !== reply.id), reply]);
      if (done) clearInterval(this.timer);
    }, 50);
  }

  protected finish(): void {
    clearInterval(this.timer);
    this.thinking.set(false);
    this.talk.update((talk) => talk.map((message) => ({ ...message, status: 'complete' as const })));
  }

  protected reset(): void {
    this.finish();
    this.talk.set([]);
  }
}
