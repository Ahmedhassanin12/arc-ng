import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { ArcMessageList, ArcPromptInput, type ListMessage, type PromptAttachment, type PromptSubmission } from '@arc-ng/blocks';
import { HlmButtonImports } from '@arc-ng/ui';
import { lucideGlobe, lucideLightbulb } from '@ng-icons/lucide';

/** Live preview of the free `prompt-input` block with a pretend reply. */
@Component({
  selector: 'app-demo-prompt-input',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcPromptInput],
  host: { class: 'mx-auto block max-w-2xl min-w-0' },
  template: `
    <arc-prompt-input
      placeholder="Ask about your customers"
      [models]="models"
      [(modelId)]="modelId"
      [tools]="tools"
      [(activeTools)]="activeTools"
      [(attachments)]="files"
      [status]="replying() ? 'streaming' : 'ready'"
      (send)="onSend($event)"
      (stop)="onStop()"
    />
    <p class="mt-2 min-h-10 text-sm text-muted-foreground" role="status">{{ note() }}</p>
  `,
})
export class DemoPromptInput {
  private timer: ReturnType<typeof setTimeout> | undefined;
  protected readonly models = [
    { id: 'fast', name: 'Fast', description: 'Short questions and summaries' },
    { id: 'thorough', name: 'Thorough', description: 'Several steps or a lot of data' },
  ];
  protected readonly tools = [
    { id: 'web', label: 'Search the web', icon: lucideGlobe },
    { id: 'think', label: 'Think longer', icon: lucideLightbulb },
  ];
  protected readonly activeTools = signal<readonly string[]>(['web']);
  protected readonly modelId = signal<string | null>('fast');
  protected readonly files = signal<readonly PromptAttachment[]>([{ id: 'demo', name: 'customers-december.csv', sizeBytes: 184_320 }]);
  protected readonly replying = signal(false);
  protected readonly note = signal('');

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected onSend({ text, attachments }: PromptSubmission): void {
    const count = attachments.length;
    this.note.set(`Sent ${text ? `"${text}"` : 'no text'} with ${count} ${count === 1 ? 'file' : 'files'}. The demo pretends to reply for 4 seconds.`);
    this.replying.set(true);
    this.timer = setTimeout(() => {
      this.replying.set(false);
      this.note.set('Reply complete.');
    }, 4000);
  }

  protected onStop(): void {
    clearTimeout(this.timer);
    this.replying.set(false);
    this.note.set('Stopped.');
  }
}

const TALK: readonly ListMessage[] = [
  { id: '1', role: 'user', text: 'Which plan do most new customers choose?', timestamp: '10:41' },
  { id: '2', role: 'assistant', text: 'Growth. In December, 58 of 91 new customers chose it, followed by Starter with 27 and Business with 6.',
    reasoning: { seconds: 4, text: 'Counted the first plan of every customer who signed up in December, and left out trials that ended without a payment.' },
    sources: [{ title: 'December signups' }, { title: 'plan-changes.csv' }],
  },
  { id: '3', role: 'user', text: 'And how many of them pay yearly?', timestamp: '10:43' },
  { id: '4', role: 'assistant', text: '', status: 'error', error: 'The reply took too long. Try again.' },
];
const ANSWER = 'Of the 58 Growth customers, 34 pay yearly. That is 59%, up from 51% in November. For Business it is 5 of 6, and Starter has no yearly price.';

/** Live preview of the free `message-list` block. "Try again" writes a scripted reply. */
@Component({
  selector: 'app-demo-message-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcMessageList, HlmButtonImports],
  host: { class: 'mx-auto block max-w-2xl min-w-0' },
  template: `
    <div class="flex h-112 flex-col rounded-xl border border-border bg-card">
      <arc-message-list class="flex-1" [messages]="talk()" [pending]="pending()" (retry)="onRetry()" />
    </div>
    <button hlmBtn variant="outline" size="sm" type="button" class="mt-3" data-demo-only (click)="onReset()">Start over</button>
  `,
})
export class DemoMessageList {
  private timer: ReturnType<typeof setInterval> | undefined;
  protected readonly talk = signal(TALK);
  protected readonly pending = signal(false);

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  protected onRetry(): void {
    const words = ANSWER.split(/(?<=\s)/);
    let shown = -10;
    this.talk.set(TALK.slice(0, 3));
    this.pending.set(true);
    clearInterval(this.timer);
    this.timer = setInterval(() => {
      if (++shown < 1) return;
      this.pending.set(false);
      const done = shown >= words.length;
      this.talk.set([...TALK.slice(0, 3), { id: '5', role: 'assistant', text: words.slice(0, shown).join(''), status: done ? 'complete' : 'streaming' }]);
      if (done) clearInterval(this.timer);
    }, 60);
  }

  protected onReset(): void {
    clearInterval(this.timer);
    this.pending.set(false);
    this.talk.set(TALK);
  }
}
