import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  PLATFORM_ID,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { HlmButtonImports } from '@arc-ng/ui/button';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideAlertCircle, lucideCheck, lucideCopy } from '@ng-icons/lucide';

export type CopyStatus = 'idle' | 'copied' | 'error';
export type CopyButtonVariant = 'default' | 'secondary' | 'outline' | 'ghost';
export type CopyButtonSize = 'xs' | 'sm' | 'default' | 'icon';

/**
 * Composite: SSR-safe copy-to-clipboard button built on `HlmButton`.
 * Uses `navigator.clipboard.writeText`, handles missing APIs and rejected
 * promises cleanly, announces status changes to assistive technologies, and
 * cleans up reset timers via `DestroyRef`.
 *
 * @example
 * <arc-copy-button value="npx arc-ng init" label="Copy" />
 */
@Component({
  selector: 'arc-copy-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, NgIcon],
  providers: [provideIcons({ lucideCopy, lucideCheck, lucideAlertCircle })],
  host: { class: 'inline-flex' },
  template: `
    <button
      hlmBtn
      type="button"
      [variant]="variant()"
      [size]="size()"
      [disabled]="disabled()"
      [attr.aria-label]="computedAriaLabel()"
      [attr.data-copy-status]="status()"
      (click)="copy()"
    >
      @if (displayLabel()) {
        <!-- As wide as the longest label, so the button and what is beside it stay still. -->
        <span class="inline-grid justify-items-center">
          <span class="col-start-1 row-start-1 inline-flex items-center gap-1.5">
            @switch (status()) {
              @case ('copied') {
                <ng-icon
                  name="lucideCheck"
                  class="icon-3.5 icon-success shrink-0"
                  [class.animate-[arc-pop_var(--duration-base)_var(--ease-standard)]]="interacted()"
                  aria-hidden="true"
                />
              }
              @case ('error') {
                <ng-icon
                  name="lucideAlertCircle"
                  class="icon-3.5 icon-danger shrink-0"
                  [class.animate-[arc-pop_var(--duration-base)_var(--ease-standard)]]="interacted()"
                  aria-hidden="true"
                />
              }
              @default {
                <ng-icon
                  name="lucideCopy"
                  class="icon-3.5 shrink-0"
                  [class.animate-[arc-pop_var(--duration-base)_var(--ease-standard)]]="interacted()"
                  aria-hidden="true"
                />
              }
            }
            {{ displayLabel() }}
          </span>
          <!-- Unseen copies of the three labels, each with the room of the icon (ps-5). -->
          @for (other of [label(), copiedLabel(), errorLabel()]; track $index) {
            <span
              aria-hidden="true"
              class="invisible col-start-1 row-start-1 h-0 overflow-hidden ps-5 before:content-[attr(data-label)]"
              [attr.data-label]="other"
            ></span>
          }
        </span>
      } @else {
        @switch (status()) {
          @case ('copied') {
            <ng-icon
              name="lucideCheck"
              class="icon-3.5 icon-success shrink-0"
              [class.animate-[arc-pop_var(--duration-base)_var(--ease-standard)]]="interacted()"
              aria-hidden="true"
            />
          }
          @case ('error') {
            <ng-icon
              name="lucideAlertCircle"
              class="icon-3.5 icon-danger shrink-0"
              [class.animate-[arc-pop_var(--duration-base)_var(--ease-standard)]]="interacted()"
              aria-hidden="true"
            />
          }
          @default {
            <ng-icon
              name="lucideCopy"
              class="icon-3.5 shrink-0"
              [class.animate-[arc-pop_var(--duration-base)_var(--ease-standard)]]="interacted()"
              aria-hidden="true"
            />
          }
        }
      }
    </button>
    <span class="sr-only" role="status" aria-live="polite" aria-atomic="true">
      {{ announcement() }}
    </span>
  `,
})
export class ArcCopyButton {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private resetTimer: ReturnType<typeof setTimeout> | null = null;
  private attemptId = 0;

  /** Text value to copy to the clipboard. */
  readonly value = input.required<string>();
  /** Visible button label while idle (pass `''` for icon-only mode). */
  readonly label = input('Copy');
  /** Visible label shown after copying succeeds. */
  readonly copiedLabel = input('Copied');
  /** Visible label shown when clipboard write fails or is unavailable. */
  readonly errorLabel = input('Copy failed');
  /** Accessible button label (recommended for icon-only buttons). */
  readonly ariaLabel = input<string | undefined>(undefined);
  /** Visual style forwarded to `HlmButton`. */
  readonly variant = input<CopyButtonVariant>('outline');
  /** Button size forwarded to `HlmButton`. */
  readonly size = input<CopyButtonSize>('xs');
  /** Disables the copy action when `true`. */
  readonly disabled = input(false);
  /** Milliseconds before status resets from `copied`/`error` back to `idle`. */
  readonly resetAfterMs = input(1800);

  /** Emits the copied string after clipboard write succeeds. */
  readonly copied = output<string>();
  /** Emits an Error when the Clipboard API is unavailable or rejects. */
  readonly copyError = output<Error>();

  /** Current copy feedback state. */
  readonly status = signal<CopyStatus>('idle');

  /** Whether the user has triggered a copy attempt (skips icon pop on initial render). */
  protected readonly interacted = signal(false);

  protected readonly displayLabel = computed(() => {
    if (this.size() === 'icon' || !this.label()) return '';
    const s = this.status();
    if (s === 'copied') return this.copiedLabel();
    if (s === 'error') return this.errorLabel();
    return this.label();
  });

  protected readonly computedAriaLabel = computed(() => {
    const explicit = this.ariaLabel();
    if (explicit) return explicit;
    return this.displayLabel() || this.label() || 'Copy to clipboard';
  });

  protected readonly announcement = computed(() => {
    const s = this.status();
    if (s === 'copied') return `${this.copiedLabel()} to clipboard`;
    if (s === 'error') return `${this.errorLabel()}: clipboard unavailable`;
    return '';
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.clearResetTimer());
  }

  /** Attempts to copy `value()` via the async Clipboard API. */
  async copy(): Promise<void> {
    if (this.disabled() || !this.isBrowser) return;

    this.clearResetTimer();
    const currentAttempt = ++this.attemptId;
    const text = this.value();

    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
      this.handleFailure(
        currentAttempt,
        new Error('Clipboard API is unavailable in this browser context.'),
      );
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      if (this.wasStopped(currentAttempt)) return;
      this.interacted.set(true);
      this.status.set('copied');
      this.copied.emit(text);
      this.scheduleReset(currentAttempt);
    } catch (err) {
      if (this.wasStopped(currentAttempt)) return;
      this.handleFailure(currentAttempt, err instanceof Error ? err : new Error(String(err)));
    }
  }

  /** Whether a newer attempt, or disabling the button, made this one pointless. */
  private wasStopped(attempt: number): boolean {
    if (attempt !== this.attemptId) return true;
    // An earlier result can still show, and its timer has been cleared.
    if (this.disabled()) this.status.set('idle');
    return this.disabled();
  }

  private handleFailure(attempt: number, error: Error): void {
    this.interacted.set(true);
    this.status.set('error');
    this.copyError.emit(error);
    this.scheduleReset(attempt);
  }

  private scheduleReset(attempt: number): void {
    const delay = this.resetAfterMs();
    if (delay <= 0) return;
    this.resetTimer = setTimeout(() => {
      if (attempt !== this.attemptId) return;
      this.status.set('idle');
      this.resetTimer = null;
    }, delay);
  }

  private clearResetTimer(): void {
    if (this.resetTimer !== null) {
      clearTimeout(this.resetTimer);
      this.resetTimer = null;
    }
  }
}
