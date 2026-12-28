import { ChangeDetectionStrategy, Component, DestroyRef, Pipe, type PipeTransform, computed, inject, signal, viewChild } from '@angular/core';
import { ArcMessageList, ArcPromptInput, type ListMessage, type MessageSource } from '@arc-ng/blocks';

/** A piece of a reply: some text, or what the reply is based on. */
interface ReplyPart {
  readonly text?: string;
  readonly sources?: readonly MessageSource[];
}

/**
 * The only function to change. Ask your server here, and yield each piece as it arrives.
 * This one pretends. Stop cancels `signal`, so pass it to `fetch`.
 */
async function* reply(messages: readonly ListMessage[], signal: AbortSignal): AsyncGenerator<ReplyPart> {
  // The word "error" fails once, so you can see what happens then.
  connectionLost = !connectionLost && /error/i.test(messages.at(-1)?.text ?? '');
  await pause(700, signal);
  for (const [index, word] of PRETEND_REPLY.split(/(?<=\s)/).entries()) {
    if (connectionLost && index === 5) throw new Error('The connection was lost.');
    yield { text: word };
    await pause(40, signal);
  }
  yield { sources: [{ title: 'Open invoices' }, { title: 'payments-december.csv' }] };
}

let connectionLost = false;
const PRETEND_REPLY = `**Two invoices are overdue.**

- \`INV-2041\` from Paperplane Studio
- \`INV-2038\` from Bramble Commerce

This is a pretend reply. Connect your own AI to get real ones.`;

const pause = (ms: number, signal: AbortSignal) =>
  new Promise<void>((done, stop) => {
    const timer = setTimeout(done, ms);
    signal.addEventListener('abort', () => (clearTimeout(timer), stop(signal.reason)), { once: true });
  });

/**
 * Turns a reply into HTML. This one knows paragraphs, lists, bold and code. For more, return what your
 * Markdown library makes. Angular removes scripts from `[innerHTML]`: never go around that for a reply.
 */
@Pipe({ name: 'markdown' })
class Markdown implements PipeTransform {
  transform(text: string): string {
    return text
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/`(.+?)`/g, '<code>$1</code>')
      .split(/\n{2,}/)
      .map((part) => (part.startsWith('- ') ? `<ul>${part.replace(/^- (.*)\n?/gm, '<li>$1</li>')}</ul>` : `<p>${part}</p>`))
      .join('');
  }
}

let nextId = 0;

@Component({
  selector: 'app-message-list-complete-chat-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcMessageList, ArcPromptInput, Markdown],
  host: { class: 'mx-auto block max-w-2xl min-w-0' },
  template: `
    <div class="flex h-128 flex-col rounded-xl border border-border bg-card">
      <arc-message-list
        class="flex-1"
        emptyTitle="Ask about your invoices"
        emptyDescription="For example, which ones are overdue."
        [messages]="messages()"
        [pending]="waiting()"
        (retry)="tryAgain()"
      >
        <ng-template let-message>
          @if (message.role === 'user') {
            <p class="text-base/7 wrap-break-word whitespace-pre-wrap">{{ message.text }}</p>
          } @else {
            <div
              class="grid gap-3 text-base/7 wrap-break-word [&_code]:font-mono [&_code]:text-sm [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:ps-5"
              [innerHTML]="message.text | markdown"
            ></div>
          }
        </ng-template>
      </arc-message-list>
      <arc-prompt-input
        class="px-4 pb-3 sm:px-6"
        placeholder="Ask a question"
        hint="Pretend replies. Write “error” to see one fail."
        [allowAttachments]="false"
        [status]="request() ? 'streaming' : 'ready'"
        (send)="ask($event.text)"
        (stop)="request()?.abort()"
      />
    </div>
  `,
})
export class MessageListCompleteChatExample {
  private readonly input = viewChild.required(ArcPromptInput);
  protected readonly messages = signal<readonly ListMessage[]>([]);
  /** The reply being written, if there is one. */
  protected readonly request = signal<AbortController | null>(null);
  protected readonly waiting = computed(() => this.request() !== null && this.messages().at(-1)?.role === 'user');

  constructor() {
    inject(DestroyRef).onDestroy(() => this.request()?.abort());
  }

  protected ask(text: string): void {
    this.removeFailed();
    this.messages.update((messages) => [...messages, { id: `message-${nextId++}`, role: 'user', text }]);
    void this.answer();
  }

  protected tryAgain(): void {
    this.removeFailed();
    void this.answer();
    // The button that was pressed is gone.
    this.input().focus();
  }

  /** A failed reply is not part of the conversation, so the AI never reads it. */
  private removeFailed(): void {
    this.messages.update((messages) => messages.filter((message) => message.status !== 'error'));
  }

  private async answer(): Promise<void> {
    const request = new AbortController();
    const asked = this.messages();
    let message: ListMessage = { id: `message-${nextId++}`, role: 'assistant', text: '', status: 'streaming' };
    const show = (change: Partial<ListMessage>) => {
      message = { ...message, ...change };
      this.messages.set([...asked, message]);
    };

    this.request.set(request);
    try {
      for await (const { text = '', sources = message.sources } of reply(asked, request.signal)) {
        show({ text: message.text + text, sources });
      }
      if (!message.text) throw new Error('The reply was empty.');
      show({ status: 'complete' });
    } catch (error) {
      if (!request.signal.aborted) {
        console.error(error);
        show({ status: 'error' });
      } else if (message.text) {
        // Stopped by the user: what has arrived stays.
        show({ status: 'complete' });
      }
    }
    this.request.set(null);
  }
}
