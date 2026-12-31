import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, TemplateRef, computed, contentChild, inject, input, model, output, signal } from '@angular/core';
import { ArcMessageList, ArcPromptInput, type ListMessage } from '@arc-ng/blocks';
import { ArcCopyButton, HlmButtonImports, HlmDropdownMenuImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBot, lucideChevronDown, lucideFile, lucideGlobe, lucideLightbulb, lucideSparkles, lucideSquarePen } from '@ng-icons/lucide';

export interface ChatMessage {
  readonly id: string;
  readonly role: 'user' | 'assistant';
  readonly content: string;
  readonly status?: 'complete' | 'streaming' | 'error';
  readonly error?: string;
  readonly attachments?: readonly string[];
  readonly context?: readonly { readonly label: string; readonly meta?: string }[];
  readonly timestamp?: string;
}

/**
 * Independently authored demo-only preview for the `chat-panel` docs page, made from the
 * free message list. No Pro source is used.
 */
@Component({
  selector: 'app-demo-chat-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCopyButton, ArcMessageList, HlmButtonImports, HlmDropdownMenuImports, NgIcon, NgTemplateOutlet],
  providers: [provideIcons({ lucideBot, lucideChevronDown, lucideFile, lucideSparkles })],
  host: { class: 'flex h-full min-h-0 min-w-0 flex-col rounded-xl border border-border bg-card shadow-panel' },
  template: `
    <header class="flex min-h-11 items-center justify-between gap-2 border-b border-border py-1.5 ps-3 pe-2.5">
      @if (chosenAgent(); as current) {
        <div class="me-auto flex min-w-0 items-center gap-2">
          <button
            hlmBtn
            variant="outline"
            size="sm"
            type="button"
            class="max-w-full font-medium text-foreground pointer-coarse:min-h-11"
            [attr.aria-label]="'Choose assistant: ' + current.name"
            [hlmDropdownMenuTrigger]="agentChoices"
          >
            <ng-icon name="lucideBot" class="icon-4 text-ai" aria-hidden="true" />
            <span class="truncate">{{ current.name }}</span>
            <ng-icon name="lucideChevronDown" class="icon-3.5 icon-muted-foreground" aria-hidden="true" />
          </button>
          <ng-template #agentChoices>
            <hlm-dropdown-menu class="w-64">
              <hlm-dropdown-menu-group>
                @for (entry of agents(); track entry.id) {
                  <button
                    hlmDropdownMenuRadio
                    type="button"
                    [checked]="entry.id === current.id"
                    [keepOpen]="false"
                    (triggered)="agentId.set(entry.id)"
                  >
                    <hlm-dropdown-menu-radio-indicator />
                    <span class="grid min-w-0">
                      <span class="truncate font-medium">{{ entry.name }}</span>
                      @if (entry.description) {
                        <span class="truncate text-xs text-muted-foreground">{{ entry.description }}</span>
                      }
                    </span>
                  </button>
                }
              </hlm-dropdown-menu-group>
            </hlm-dropdown-menu>
          </ng-template>
          @if (description()) {
            <p class="hidden truncate text-xs text-muted-foreground sm:block">{{ description() }}</p>
          }
        </div>
      } @else {
        <span class="grid size-7 shrink-0 place-items-center rounded-md bg-ai-soft text-ai" aria-hidden="true">
          <ng-icon name="lucideSparkles" class="icon-4" />
        </span>
        <div class="me-auto min-w-0">
          <h2 class="truncate text-sm font-semibold">{{ title() }}</h2>
          @if (description()) {
            <p class="truncate text-xs text-muted-foreground">{{ description() }}</p>
          }
        </div>
      }
      <ng-content select="[chatActions]" />
    </header>
    @if (!loading() && !messages().length) {
      <div class="grid min-h-0 flex-1 place-content-center overflow-y-auto p-6">
        <ng-content select="[chatEmpty]">
          <p class="text-center text-title font-semibold">{{ emptyTitle() }}</p>
          <p class="mt-1 text-center text-sm text-muted-foreground">{{ emptyDescription() }}</p>
        </ng-content>
      </div>
    } @else {
      <arc-message-list class="flex-1" [label]="title()" [messages]="listed()" [assistantName]="assistantName()" [loading]="loading()" [pending]="waits()" (retry)="again($event.id)">
        <ng-template let-item>
          @let message = find(item.id);
          @if (message) {
            @for (about of message.context; track $index) {
              <p class="mb-2 flex w-fit max-w-full gap-2 rounded-md border border-border bg-card px-2.5 py-1 text-sm">
                <span class="truncate">{{ about.label }}</span><span class="shrink-0 text-muted-foreground">{{ about.meta }}</span>
              </p>
            }
            @for (part of message.content.split(fence); track $index; let code = $odd) {
              @if (code) {
                <div class="my-3 overflow-hidden rounded-lg border border-border bg-background" dir="ltr">
                  <div class="flex items-center justify-between border-b border-border bg-muted py-1 ps-4 pe-1.5 text-sm text-muted-foreground">
                    {{ part.split(breakLine)[0] }}
                    <arc-copy-button [value]="body(part)" variant="ghost" ariaLabel="Copy the code" />
                  </div>
                  <pre class="overflow-x-auto p-4 text-sm/6" tabindex="0"><code>{{ body(part) }}</code></pre>
                </div>
              } @else {
                <p class="text-base/7 whitespace-pre-wrap">{{ part.trim() }}</p>
              }
            }
            @for (file of message.attachments; track file) {
              <p class="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground"><ng-icon name="lucideFile" class="icon-4" aria-hidden="true" />{{ file }}</p>
            }
            @if (message.role === 'assistant') {
              @if (messageSteps(); as steps) {
                <div class="mt-3"><ng-container [ngTemplateOutlet]="steps" [ngTemplateOutletContext]="{ $implicit: message }" /></div>
              }
              @if (messageFooter(); as footer) {
                <div class="mt-2 min-h-8">
                  @if (message.status !== 'streaming') {
                    <ng-container [ngTemplateOutlet]="footer" [ngTemplateOutletContext]="{ $implicit: message }" />
                  }
                </div>
              }
            }
          }
        </ng-template>
      </arc-message-list>
    }
    <div class="mx-auto w-full max-w-3xl px-4 pb-3 empty:hidden sm:px-6">
      <ng-content select="[chatSuggestions]" />
      <ng-content select="[chatComposer]" />
    </div>
  `,
})
export class DemoChatPanel {
  /** Panel title. */
  readonly title = input('Assistant');
  /** Line under the title, such as the data the assistant can see. */
  readonly description = input<string>();
  /** Conversation, oldest message first. */
  readonly messages = input.required<readonly ChatMessage[]>();
  /** Name read out before each reply. */
  readonly assistantName = input('Assistant');
  /** Placeholders while an earlier conversation loads. */
  readonly loading = input(false);
  /** Heading shown before the first message. */
  readonly emptyTitle = input('How can I help?');
  /** Text shown before the first message. */
  readonly emptyDescription = input('Ask a question about your workspace.');

  /** Assistants to switch between in the header. */
  readonly agents = input<readonly { readonly id: string; readonly name: string; readonly description?: string }[]>([]);
  /** Id of the chosen assistant. */
  readonly agentId = model<string | null>(null);

  /** Emits the failed reply to ask for again. */
  readonly retry = output<ChatMessage>();

  protected readonly messageSteps = contentChild<TemplateRef<unknown>>('messageSteps');
  protected readonly messageFooter = contentChild<TemplateRef<unknown>>('messageFooter');

  protected readonly fence = '```';
  protected readonly breakLine = '\n';
  protected readonly chosenAgent = computed(
    () => this.agents().find((entry) => entry.id === this.agentId()) ?? this.agents()[0],
  );
  /** A reply without any text yet shows as "writing". */
  protected readonly waits = computed(() => {
    const last = this.messages().at(-1);
    return last?.status === 'streaming' && !last.content;
  });
  protected readonly listed = computed(() =>
    (this.waits() ? this.messages().slice(0, -1) : this.messages()).map(
      ({ id, role, content, status, error, timestamp }): ListMessage => ({ id, role, text: content, status, error, timestamp }),
    ),
  );

  protected find(id: string): ChatMessage | undefined {
    return this.messages().find((message) => message.id === id);
  }

  /** Code without the name of its language. */
  protected body(part: string): string {
    return part.slice(part.indexOf('\n') + 1).trimEnd();
  }

  protected again(id: string): void {
    const message = this.find(id);
    if (message) this.retry.emit(message);
  }
}

const REPLY = `Revenue is up 12.6% this month. Most of it comes from 14 workspaces that moved to the Growth plan after the new reports shipped.

This query lists them:
\`\`\`sql
select workspace, upgraded_at, mrr_change
from plan_changes
where new_plan = 'growth'
  and upgraded_at >= '2026-12-01'
order by mrr_change desc;
\`\`\`
Do you want the same list for November?`;
const START: readonly ChatMessage[] = [
  { id: 'q0', role: 'user', content: 'Why did revenue go up this month?' },
  { id: 'a0', role: 'assistant', content: REPLY },
];

/** A working chat with one scripted reply. */
@Component({
  selector: 'app-demo-data-chat',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcPromptInput, DemoChatPanel, HlmButtonImports, NgIcon],
  providers: [provideIcons({ lucideSquarePen })],
  host: { class: 'site-demo-tall block h-176 min-w-0' },
  template: `
    <app-demo-chat-panel title="Ask your data" description="Demo with one scripted reply" [messages]="talk()">
      <button chatActions hlmBtn variant="ghost" size="sm" type="button" (click)="reset()">
        <ng-icon name="lucideSquarePen" aria-hidden="true" />
        New chat
      </button>
      <!-- Kept in place while a reply is written, so the composer does not move. -->
      <div chatSuggestions class="mb-2 flex gap-2 overflow-x-auto p-0.5">
        @for (question of questions; track question) {
          <button hlmBtn variant="outline" size="sm" type="button" class="shrink-0 rounded-full font-normal" [disabled]="answering()" (click)="ask(question)">
            {{ question }}
          </button>
        }
      </div>
      <arc-prompt-input
        chatComposer
        placeholder="Ask about revenue"
        [models]="models"
        [tools]="tools"
        [(activeTools)]="activeTools"
        [status]="answering() ? 'streaming' : 'ready'"
        (send)="ask($event.text)"
        (stop)="finish()"
      />
    </app-demo-chat-panel>
  `,
})
export class DemoDataChat {
  private timer: ReturnType<typeof setInterval> | undefined;
  private count = 0;
  protected readonly models = [
    { id: 'fast', name: 'Fast', description: 'Short questions and summaries' },
    { id: 'thorough', name: 'Thorough', description: 'Several steps or a lot of data' },
  ];
  protected readonly tools = [
    { id: 'web', label: 'Search the web', icon: lucideGlobe },
    { id: 'think', label: 'Think longer', icon: lucideLightbulb },
  ];
  protected readonly questions = ['Show November too', 'Which plan grew most?', 'Draft a short summary'];
  protected readonly activeTools = signal<readonly string[]>([]);
  protected readonly talk = signal(START);
  protected readonly answering = computed(() => this.talk().at(-1)?.status === 'streaming');

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  protected ask(text: string): void {
    this.finish();
    const id = `a${++this.count}`;
    const words = REPLY.split(/(?<=\s)/);
    let shown = -8;
    this.talk.update((talk) => [...talk, { id: `q${id}`, role: 'user', content: text }, { id, role: 'assistant', content: '', status: 'streaming' }]);
    this.timer = setInterval(() => {
      if (++shown < 1) return;
      const done = shown >= words.length;
      this.talk.update((talk) => [...talk.slice(0, -1), { id, role: 'assistant', content: words.slice(0, shown).join(''), status: done ? 'complete' : 'streaming' }]);
      if (done) clearInterval(this.timer);
    }, 50);
  }

  protected finish(): void {
    clearInterval(this.timer);
    this.talk.update((talk) => talk.filter((message) => message.content).map((message) => ({ ...message, status: 'complete' as const })));
  }

  protected reset(): void {
    clearInterval(this.timer);
    this.talk.set([]);
  }
}
