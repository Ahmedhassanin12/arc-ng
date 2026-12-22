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
import { lucideArrowDown, lucideCircleAlert, lucideMessageSquare } from '@ng-icons/lucide';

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
  providers: [provideIcons({ lucideArrowDown, lucideCircleAlert, lucideMessageSquare })],
  host: { class: 'relative flex min-h-0 min-w-0 flex-col' },
  template: `
    <div
      #scroller
      role="log"
      tabindex="0"
      class="min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      [attr.aria-label]="label()"
      [attr.aria-busy]="loading() || busy()"
      (scroll)="onScroll()"
    >
      @if (loading()) {
        <div class="grid gap-6 p-4">
          <span class="sr-only">Loading messages</span>
          <hlm-skeleton class="ms-auto h-10 w-1/2" />
          <div class="grid gap-2">
            <hlm-skeleton class="h-4 w-full" />
            <hlm-skeleton class="h-4 w-5/6" />
            <hlm-skeleton class="h-4 w-2/3" />
          </div>
        </div>
      } @else if (messages().length === 0 && !pending()) {
        <div class="grid min-h-full place-content-center justify-items-center p-6 text-center">
          <ng-icon name="lucideMessageSquare" class="size-5 text-muted-foreground" aria-hidden="true" />
          <p class="mt-3 text-sm font-semibold">{{ emptyTitle() }}</p>
          <p class="mt-1 max-w-xs text-sm text-muted-foreground">{{ emptyDescription() }}</p>
        </div>
      } @else {
        <ol class="grid gap-6 p-4">
          @for (message of messages(); track message.id) {
            <li class="min-w-0" [attr.data-role]="message.role">
              <div [class]="message.role === 'user' ? 'ms-auto w-fit max-w-[85%] rounded-lg bg-accent px-3 py-2' : ''">
                <span class="sr-only">{{ message.role === 'user' ? 'You' : assistantName() }}:</span>
                @if (body(); as template) {
                  <ng-container [ngTemplateOutlet]="template" [ngTemplateOutletContext]="{ $implicit: message }" />
                } @else {
                  <p class="text-base/7 wrap-break-word whitespace-pre-wrap">{{ message.text }}</p>
                }
              </div>
              @if (message.status === 'error') {
                <div class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
                  <span class="flex items-start gap-1.5 text-danger">
                    <ng-icon name="lucideCircleAlert" class="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    {{ message.error || 'The reply did not arrive. Check your connection and try again.' }}
                  </span>
                  <button hlmBtn variant="outline" size="sm" type="button" (click)="retry.emit(message)">Try again</button>
                </div>
              }
              @if (message.timestamp) {
                <p class="mt-1 text-xs text-muted-foreground tabular-nums" [class.text-end]="message.role === 'user'">
                  {{ message.timestamp }}
                </p>
              }
            </li>
          }
          @if (pending()) {
            <li class="flex h-7 items-center gap-2 text-sm text-muted-foreground">
              <span class="size-2 animate-pulse rounded-full bg-primary" aria-hidden="true"></span>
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
        class="absolute start-1/2 bottom-3 -translate-x-1/2 bg-card pointer-coarse:min-h-11"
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
      const last = this.messages().at(-1);
      this.pending();
      // Your own new message always comes into view.
      const sent = last?.role === 'user' && last.id !== this.lastSentId;
      if (last?.role === 'user') this.lastSentId = last.id;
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
