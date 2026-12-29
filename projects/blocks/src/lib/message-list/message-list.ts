import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  TemplateRef,
  afterRenderEffect,
  computed,
  contentChild,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { HlmButtonImports, HlmSkeletonImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowDown, lucideChevronRight, lucideCircleAlert, lucideFileText, lucideMessageSquare, lucideSparkles } from '@ng-icons/lucide';

export interface MessageSource {
  /** Name of the page, file or report. */
  readonly title: string;
  /** Address of the source. Without one, only the name is shown. */
  readonly url?: string;
}

export interface MessageReasoning {
  /** What the assistant thought, shown when the user opens it. */
  readonly text: string;
  /** How long it thought. Leave it out while it still thinks. */
  readonly seconds?: number;
}

export interface ListMessage {
  /** Stable unique message id. */
  readonly id: string;
  /** Who wrote the message. */
  readonly role: 'user' | 'assistant';
  /** Message text. Line breaks are kept. */
  readonly text: string;
  /** Formatted time, such as `'10:42'`. */
  readonly timestamp?: string;
  /** `'streaming'` while text is still arriving, `'error'` when the reply failed. */
  readonly status?: 'complete' | 'streaming' | 'error';
  /** What went wrong and what to do, shown when `status` is `'error'`. */
  readonly error?: string;
  /** How the assistant came to the reply. Closed until the user opens it. */
  readonly reasoning?: MessageReasoning;
  /** What the reply is based on, shown under it. */
  readonly sources?: readonly MessageSource[];
}

/** Scrolling down this close to the end follows the conversation again, in pixels. */
const FOLLOW_DISTANCE = 32;

/**
 * Block: AI Message List (free)
 * Follows new text as it arrives. Scrolling up stops that, and a button brings you back.
 * Give it a height, or place it in a flex column that has one.
 *
 * @example
 * <arc-message-list
 *   class="h-96"
 *   [messages]="messages()"
 *   [pending]="waiting()"
 *   (retry)="askAgain($event)" />
 */
@Component({
  selector: 'arc-message-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmSkeletonImports, NgIcon, NgTemplateOutlet],
  providers: [provideIcons({ lucideArrowDown, lucideChevronRight, lucideCircleAlert, lucideFileText, lucideMessageSquare, lucideSparkles })],
  host: { class: '@container relative flex min-h-0 min-w-0 flex-col' },
  template: `
    <div
      #scroller
      role="log"
      tabindex="0"
      class="relative min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      [attr.aria-label]="label()"
      [attr.aria-busy]="loading() || busy()"
      (scroll)="onScroll()"
    >
      @if (loading()) {
        <div class="mx-auto grid max-w-3xl gap-8 p-4 @sm:p-6">
          <span class="sr-only">Loading messages</span>
          <hlm-skeleton class="ms-auto h-12 w-1/2 rounded-xl" />
          <div class="grid gap-2">
            <hlm-skeleton class="h-4 w-full" />
            <hlm-skeleton class="h-4 w-5/6" />
            <hlm-skeleton class="h-4 w-2/3" />
          </div>
        </div>
      } @else if (messages().length === 0 && !pending()) {
        <div class="grid min-h-full place-content-center justify-items-center p-6 text-center">
          <ng-icon name="lucideMessageSquare" class="icon-5 icon-muted-foreground" aria-hidden="true" />
          <p class="mt-3 text-sm font-semibold">{{ emptyTitle() }}</p>
          <p class="mt-1 max-w-xs text-sm text-muted-foreground">{{ emptyDescription() }}</p>
        </div>
      } @else {
        <ol class="mx-auto grid max-w-3xl gap-8 p-4 @sm:p-6">
          @for (message of messages(); track message.id) {
            <li class="min-w-0" [attr.data-role]="message.role">
              <div [class]="message.role === 'user' ? 'ms-auto w-fit max-w-[85%] rounded-xl bg-[color-mix(in_oklch,var(--primary)_12%,var(--card))] px-4 py-2.5' : ''">
                <span class="sr-only">{{ message.role === 'user' ? 'You' : assistantName() }}:</span>
                @if (message.role === 'assistant') {
                  <div class="mb-3 flex items-center gap-2 text-sm font-semibold" aria-hidden="true">
                    <span class="grid size-6 place-items-center rounded-full bg-primary text-primary-foreground">
                      <ng-icon name="lucideSparkles" class="icon-3.5" />
                    </span>
                    {{ assistantName() }}
                  </div>
                }
                @if (message.reasoning; as reasoning) {
                  <details class="group mb-3 text-sm">
                    <summary
                      class="flex w-fit cursor-pointer list-none items-center gap-1 rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11"
                    >
                      {{ reasoning.seconds === undefined ? 'Thinking' : 'Thought for ' + reasoning.seconds + (reasoning.seconds === 1 ? ' second' : ' seconds') }}
                      <ng-icon
                        name="lucideChevronRight"
                        class="icon-4 transition-transform duration-(--duration-fast) ease-standard rtl:rotate-180 group-open:rotate-90 group-open:rtl:rotate-90"
                        aria-hidden="true"
                      />
                    </summary>
                    <p class="mt-2 border-s-2 border-border ps-4 leading-6 whitespace-pre-wrap text-muted-foreground">{{ reasoning.text }}</p>
                  </details>
                }
                @if (body(); as template) {
                  <ng-container [ngTemplateOutlet]="template" [ngTemplateOutletContext]="{ $implicit: message }" />
                } @else {
                  <p class="text-base/7 wrap-break-word whitespace-pre-wrap">{{ message.text }}@if (message.status === 'streaming') {<span class="ms-0.5 inline-block h-4 w-0.5 translate-y-0.5 motion-safe:animate-pulse bg-primary" aria-hidden="true"></span>}</p>
                }
              </div>
              @if (message.sources?.length) {
                <ul class="mt-4 flex flex-wrap gap-2 text-sm" aria-label="Sources">
                  @for (source of message.sources; track $index) {
                    <li class="min-w-0">
                      @if (source.url) {
                        <a
                          class="flex min-h-8 max-w-full items-center gap-2 rounded-full border border-outline px-3 outline-none transition-colors duration-(--duration-fast) hover:bg-hover active:bg-accent focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11"
                          target="_blank"
                          rel="noopener noreferrer"
                          [href]="source.url"
                        >
                          <ng-icon name="lucideFileText" class="icon-4 shrink-0 icon-muted-foreground" aria-hidden="true" />
                          <span class="truncate">{{ source.title }}</span>
                        </a>
                      } @else {
                        <span class="flex min-h-8 items-center gap-2 rounded-full border border-border px-3">
                          <ng-icon name="lucideFileText" class="icon-4 shrink-0 icon-muted-foreground" aria-hidden="true" />
                          <span class="truncate">{{ source.title }}</span>
                        </span>
                      }
                    </li>
                  }
                </ul>
              }
              @if (message.status === 'error') {
                <div class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
                  <span class="flex items-start gap-1.5 text-danger">
                    <ng-icon name="lucideCircleAlert" class="mt-0.5 icon-4 shrink-0" aria-hidden="true" />
                    {{ message.error || 'The reply did not arrive. Check your connection and try again.' }}
                  </span>
                  <button hlmBtn variant="outline" size="sm" type="button" (click)="retry.emit(message)">Try again</button>
                </div>
              }
              @if (message.timestamp) {
                <p class="mt-1.5 text-xs text-muted-foreground tabular-nums" [class.text-end]="message.role === 'user'">
                  {{ message.timestamp }}
                </p>
              }
            </li>
          }
          @if (pending()) {
            <li class="flex h-7 items-center gap-3 text-sm text-muted-foreground">
              <span class="flex gap-1" aria-hidden="true">
                @for (dot of [0, 200, 400]; track dot) {
                  <span class="size-1.5 motion-safe:animate-pulse rounded-full bg-primary" [style.animation-delay.ms]="dot"></span>
                }
              </span>
              {{ pendingLabel() }}
            </li>
          }
        </ol>
      }
    </div>

    @if (!following()) {
      <!-- Floats over the list, so the conversation stays where it is. -->
      <button
        hlmBtn
        variant="outline"
        size="sm"
        type="button"
        class="absolute left-1/2 bottom-3 -translate-x-1/2 rounded-full bg-card shadow-popover pointer-coarse:min-h-11"
        (click)="follow()"
      >
        <ng-icon name="lucideArrowDown" aria-hidden="true" />
        Latest message
      </button>
    }
  `,
})
export class ArcMessageList {
  /** Conversation, oldest message first. */
  readonly messages = input.required<readonly ListMessage[]>();
  /** Accessible name of the conversation. */
  readonly label = input('Conversation');
  /** Name of the assistant, read out before each reply. */
  readonly assistantName = input('Assistant');
  /** Shows that a reply was requested and no text has arrived yet. */
  readonly pending = input(false);
  /** Words shown while `pending` is on. */
  readonly pendingLabel = input('Writing a reply');
  /** Shows placeholders while an earlier conversation loads. */
  readonly loading = input(false);
  /** Heading shown before the first message. */
  readonly emptyTitle = input('No messages yet');
  /** Supporting text shown before the first message. */
  readonly emptyDescription = input('Ask a question to start the conversation.');

  /** Emitted when the user asks for a failed reply again. */
  readonly retry = output<ListMessage>();

  /** Optional template for the message body, with the message as its context. */
  protected readonly body = contentChild(TemplateRef);
  private readonly scroller = viewChild.required<ElementRef<HTMLElement>>('scroller');
  protected readonly following = signal(true);
  protected readonly busy = computed(
    () => this.pending() || this.messages().some((message) => message.status === 'streaming'),
  );
  private lastSentId: string | undefined;
  private lastTop = 0;

  constructor() {
    afterRenderEffect(() => {
      const mine = this.messages().filter((message) => message.role === 'user').at(-1)?.id;
      this.pending();
      this.loading();
      // Your own new message always comes into view, also when an empty reply arrives with it.
      const sent = mine !== undefined && mine !== this.lastSentId;
      this.lastSentId = mine;
      // The reader may have scrolled since the last scroll event.
      this.onScroll();
      if (sent || untracked(this.following)) this.follow();
    });
  }

  /** Scrolls to the latest message and follows new text again. */
  follow(): void {
    const element = this.scroller().nativeElement;
    element.scrollTop = element.scrollHeight;
    this.lastTop = element.scrollTop;
    this.following.set(true);
  }

  protected onScroll(): void {
    const { scrollHeight, scrollTop, clientHeight } = this.scroller().nativeElement;
    const distance = scrollHeight - scrollTop - clientHeight;
    const movedUp = scrollTop < this.lastTop - 1 && distance > 1;
    this.lastTop = scrollTop;
    // Only moving up stops following. New text also adds distance, but that is not the reader.
    if (movedUp) this.following.set(false);
    else if (distance < FOLLOW_DISTANCE) this.following.set(true);
  }
}
